// Shared security utilities for edge functions
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

export interface SecurityContext {
  user: any;
  userRole: string | null;
  ipAddress: string;
  userAgent: string;
  startTime: number;
}

export interface ValidationError {
  field: string;
  message: string;
}

export class SecurityValidator {
  private _supabase: any;

  constructor(supabaseUrl: string, supabaseKey: string) {
    this._supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    });
  }

  get supabase() {
    return this._supabase;
  }

  // Authenticate and get user context
  async authenticateRequest(req: Request): Promise<SecurityContext> {
    const startTime = Date.now();
    const authHeader = req.headers.get('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new Error('Missing or invalid authorization header');
    }

    const { data: { user }, error: authError } = await this._supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      throw new Error('Invalid or expired token');
    }

    // Get user role
    const { data: userRole } = await this._supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle();

    // Extract IP and User-Agent
    const ipAddress = req.headers.get('x-forwarded-for') || 
                     req.headers.get('x-real-ip') || 
                     'unknown';
    
    const userAgent = req.headers.get('user-agent') || 'unknown';

    return {
      user,
      userRole: userRole?.role || null,
      ipAddress,
      userAgent,
      startTime
    };
  }

  // Role-based access control
  hasRole(context: SecurityContext, requiredRole: string): boolean {
    if (context.userRole === 'admin') return true; // Admin can do everything
    return context.userRole === requiredRole;
  }

  hasAnyRole(context: SecurityContext, roles: string[]): boolean {
    if (context.userRole === 'admin') return true;
    return roles.includes(context.userRole || '');
  }

  // Input validation
  validateRequired(data: any, fields: string[]): ValidationError[] {
    const errors: ValidationError[] = [];
    
    fields.forEach(field => {
      if (!data[field] || data[field] === '') {
        errors.push({ field, message: `${field} is required` });
      }
    });

    return errors;
  }

  validateStringLength(data: any, field: string, minLength: number, maxLength: number): ValidationError[] {
    const errors: ValidationError[] = [];
    const value = data[field];

    if (value && typeof value === 'string') {
      if (value.length < minLength) {
        errors.push({ field, message: `${field} must be at least ${minLength} characters` });
      }
      if (value.length > maxLength) {
        errors.push({ field, message: `${field} must be no more than ${maxLength} characters` });
      }
    }

    return errors;
  }

  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  validateUUID(id: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
  }

  // Sanitize input to prevent XSS and other attacks
  sanitizeString(input: string): string {
    if (typeof input !== 'string') return '';
    
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+\s*=/gi, '') // Remove event handlers
      .trim();
  }

  // Enhanced audit logging
  async logAuditEvent(
    context: SecurityContext,
    action: string,
    resourceType: string,
    resourceId?: string,
    details?: any,
    success: boolean = true,
    error?: string
  ): Promise<void> {
    const endTime = Date.now();
    const duration = endTime - context.startTime;

    try {
      await this._supabase.rpc('log_audit_event_enhanced', {
        p_action: action,
        p_resource_type: resourceType,
        p_resource_id: resourceId,
        p_user_id: context.user.id,
        p_user_email: context.user.email,
        p_ip_address: context.ipAddress,
        p_user_agent: context.userAgent,
        p_details: {
          ...details,
          success,
          error,
          duration_ms: duration,
          timestamp: new Date().toISOString()
        }
      });
    } catch (auditError) {
      console.error('Failed to log audit event:', auditError);
      // Don't throw here as audit logging shouldn't break the main operation
    }
  }

  // Create standardized error response
  createErrorResponse(
    message: string, 
    status: number = 500, 
    corsHeaders: Record<string, string> = {},
    context?: SecurityContext,
    action?: string,
    resourceType?: string
  ): Response {
    // Log failed operations
    if (context && action && resourceType) {
      this.logAuditEvent(context, action, resourceType, undefined, { error_message: message }, false, message);
    }

    // Don't leak sensitive information in production
    const safeMessage = status === 500 ? 'Internal server error' : message;

    return new Response(JSON.stringify({ error: safeMessage }), {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Rate limiting check (basic implementation)
  async checkRateLimit(userId: string, action: string, maxRequests: number = 100, windowMs: number = 60000): Promise<boolean> {
    // This is a basic implementation - in production you'd want Redis or similar
    // For now, we'll just log and return true (no rate limiting)
    console.log(`Rate limit check for user ${userId}, action ${action}`);
    return true;
  }
}