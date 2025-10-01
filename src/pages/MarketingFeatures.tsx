import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import protexaLogo from "@/assets/protexa-logo.png";
import { 
  Brain, 
  FileText, 
  CheckCircle, 
  Clock, 
  Users, 
  ArrowRight,
  Star,
  Check,
  Play,
  Zap,
  Target,
  BarChart3,
  AlertTriangle,
  TrendingUp,
  Lock,
  Eye,
  Search
} from "lucide-react";

const MarketingFeatures = () => {
  const features = [
    {
      id: "risk-assessment",
      title: "Risk Assessment AI",
      subtitle: "Smart gap analysis with instant task creation",
      description: "Instantly map gaps to HIPAA sections with confidence scoring. Our AI analyzes your current compliance state and identifies exactly what needs attention.",
      icon: Brain,
      color: "blue",
      highlights: [
        "Automated gap analysis across all HIPAA sections",
        "Confidence scoring for each requirement",
        "Instant task creation with priority levels",
        "Historical trend analysis and benchmarking"
      ],
      benefits: [
        "Reduce assessment time by 75%",
        "Identify compliance gaps in minutes, not hours",
        "Automatically prioritize based on risk level",
        "Track progress over time with visual dashboards"
      ]
    },
    {
      id: "evidence-management",
      title: "Evidence AI",
      subtitle: "OCR + auto-classification of documents",
      description: "Upload PDFs and images, we extract, classify, and link to the right requirement. Never lose track of compliance evidence again.",
      icon: FileText,
      color: "green",
      highlights: [
        "Advanced OCR for all document types",
        "Intelligent document classification",
        "Automatic linking to HIPAA requirements",
        "Version control and audit trails"
      ],
      benefits: [
        "Process documents 10x faster than manual review",
        "99.5% accuracy in document classification",
        "Automatic evidence linking saves hours",
        "Complete audit trail for compliance tracking"
      ]
    },
    {
      id: "reports-generation",
      title: "Reports AI",
      subtitle: "Executive summaries & auto-generated citations",
      description: "Auto-generate audit-ready reports in minutes, not weeks. Executive summaries with auto-generated citations and compliance status.",
      icon: BarChart3,
      color: "purple",
      highlights: [
        "Executive summary generation",
        "Auto-generated citations and references",
        "Audit-ready report formatting",
        "Customizable report templates"
      ],
      benefits: [
        "Generate reports 90% faster than manual process",
        "Professional formatting ready for auditors",
        "Consistent reporting across all assessments",
        "Export to multiple formats (PDF, Word, Excel)"
      ]
    },
    {
      id: "task-management",
      title: "Tasks AI",
      subtitle: "Priority scoring, assignment, natural language tasks",
      description: "Turn findings into smart tasks with automatic priority scoring. Natural language task creation and intelligent assignment to team members.",
      icon: Target,
      color: "orange",
      highlights: [
        "Intelligent priority scoring algorithm",
        "Natural language task creation",
        "Smart assignment based on expertise",
        "Progress tracking and deadline management"
      ],
      benefits: [
        "Automatically prioritize tasks by risk level",
        "Create tasks using natural language",
        "Optimize team workload distribution",
        "Never miss critical deadlines"
      ]
    },
    {
      id: "dashboard-analytics",
      title: "Dashboard AI",
      subtitle: "Anomaly detection & trend analysis",
      description: "Monitor compliance health with anomaly detection and trend analysis. Stay ahead of potential issues with proactive alerts.",
      icon: TrendingUp,
      color: "indigo",
      highlights: [
        "Real-time anomaly detection",
        "Advanced trend analysis",
        "Proactive compliance alerts",
        "Customizable dashboard views"
      ],
      benefits: [
        "Catch compliance issues before they become problems",
        "Identify patterns and trends in your data",
        "Get notified of unusual activity immediately",
        "Make data-driven compliance decisions"
      ]
    },
    {
      id: "security-privacy",
      title: "Security & Privacy",
      subtitle: "Enterprise-grade security built for healthcare",
      description: "Bank-level security with HIPAA compliance at its core. Your data is protected with enterprise-grade encryption and privacy controls.",
      icon: Lock,
      color: "red",
      highlights: [
        "End-to-end encryption",
        "HIPAA-compliant data handling",
        "SOC2 Type II certification",
        "Role-based access controls"
      ],
      benefits: [
        "Meet all HIPAA security requirements",
        "Protect sensitive healthcare data",
        "Granular access controls for team members",
        "Regular security audits and compliance checks"
      ]
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: "bg-blue-100 text-blue-600",
      green: "bg-green-100 text-green-600",
      purple: "bg-purple-100 text-purple-600",
      orange: "bg-orange-100 text-orange-600",
      indigo: "bg-indigo-100 text-indigo-600",
      red: "bg-red-100 text-red-600"
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  const getIntegrationColorClasses = (color: string) => {
    const colors = {
      blue: "bg-blue-100 text-blue-600",
      green: "bg-green-100 text-green-600",
      purple: "bg-purple-100 text-purple-600",
      orange: "bg-orange-100 text-orange-600",
      indigo: "bg-indigo-100 text-indigo-600",
      red: "bg-red-100 text-red-600"
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <img 
                src={protexaLogo} 
                alt="Protexa AI Shield" 
                className="h-8 w-8"
              />
              <span className="text-xl font-bold text-gray-900">Protexa AI Shield</span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="/marketing" className="text-gray-600 hover:text-gray-900 transition-colors">Home</a>
              <a href="/marketing/features" className="text-blue-600 font-medium">Features</a>
              <a href="/marketing/pricing" className="text-gray-600 hover:text-gray-900 transition-colors">Pricing</a>
              <a href="/marketing/about" className="text-gray-600 hover:text-gray-900 transition-colors">About</a>
              <a href="/marketing/contact" className="text-gray-600 hover:text-gray-900 transition-colors">Contact</a>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={() => window.location.href = '/auth'}>Sign In</Button>
              <Button size="sm" onClick={() => window.location.href = '/marketing/contact'}>Request Demo</Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-b from-blue-50 to-white relative overflow-hidden">
        {/* Animated background gradient */}
        <motion.div 
          className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50 -z-10"
          animate={{
            background: [
              "linear-gradient(135deg, #f0f9ff 0%, #ffffff 50%, #faf5ff 100%)",
              "linear-gradient(135deg, #faf5ff 0%, #ffffff 50%, #f0f9ff 100%)",
              "linear-gradient(135deg, #f0f9ff 0%, #ffffff 50%, #faf5ff 100%)"
            ]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <Badge variant="secondary" className="mb-6">
                <Brain className="h-4 w-4 mr-2" />
                AI-Powered Features
              </Badge>
            </motion.div>
            
            <motion.h1 
              className="text-4xl md:text-6xl font-bold text-gray-900 mb-6"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            >
              Powerful AI Features for{" "}
              <motion.span 
                className="text-blue-600"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.8, ease: "easeOut" }}
              >
                HIPAA Compliance
              </motion.span>
            </motion.h1>
            
            <motion.p 
              className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            >
              Discover how our AI-powered modules work together to transform your 
              compliance workflow from manual and error-prone to intelligent and automated.
            </motion.p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-24">
            {features.map((feature, index) => {
              const IconComponent = feature.icon;
              const isEven = index % 2 === 0;
              
              return (
                <motion.div 
                  key={feature.id} 
                  className={`grid lg:grid-cols-2 gap-12 items-center ${!isEven ? 'lg:grid-flow-col-dense' : ''}`}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: index * 0.2, ease: "easeOut" }}
                >
                  <motion.div 
                    className={isEven ? 'lg:pr-8' : 'lg:pl-8'}
                    initial={{ opacity: 0, x: isEven ? -40 : 40 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: index * 0.2 + 0.2, ease: "easeOut" }}
                  >
                    <motion.div 
                      className="flex items-center space-x-3 mb-6"
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <motion.div 
                        className={`p-3 rounded-lg ${getColorClasses(feature.color)}`}
                        whileHover={{ rotate: 5, scale: 1.1 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <IconComponent className="h-8 w-8" />
                      </motion.div>
                      <div>
                        <h2 className="text-3xl font-bold text-gray-900">{feature.title}</h2>
                        <p className="text-lg text-gray-600">{feature.subtitle}</p>
                      </div>
                    </motion.div>
                    
                    <motion.p 
                      className="text-lg text-gray-600 mb-8"
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: index * 0.2 + 0.3, ease: "easeOut" }}
                    >
                      {feature.description}
                    </motion.p>

                    <div className="space-y-6">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: index * 0.2 + 0.4, ease: "easeOut" }}
                      >
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Capabilities</h3>
                        <ul className="space-y-3">
                          {feature.highlights.map((highlight, i) => (
                            <motion.li 
                              key={i} 
                              className="flex items-start"
                              initial={{ opacity: 0, x: -10 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.3, delay: index * 0.2 + 0.5 + i * 0.05, ease: "easeOut" }}
                            >
                              <Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                              <span className="text-gray-600">{highlight}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: index * 0.2 + 0.6, ease: "easeOut" }}
                      >
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Benefits</h3>
                        <ul className="space-y-3">
                          {feature.benefits.map((benefit, i) => (
                            <motion.li 
                              key={i} 
                              className="flex items-start"
                              initial={{ opacity: 0, x: -10 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.3, delay: index * 0.2 + 0.7 + i * 0.05, ease: "easeOut" }}
                            >
                              <Zap className="h-5 w-5 text-blue-500 mr-3 mt-0.5 flex-shrink-0" />
                              <span className="text-gray-600">{benefit}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </motion.div>
                    </div>
                  </motion.div>

                  <motion.div 
                    className={`${isEven ? 'lg:order-first' : ''}`}
                    initial={{ opacity: 0, x: isEven ? 40 : -40 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: index * 0.2 + 0.3, ease: "easeOut" }}
                  >
                    <motion.div
                      whileHover={{ scale: 1.02, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <Card className="p-8 h-full">
                        <div className="text-center">
                          <motion.div 
                            className={`inline-flex p-4 rounded-2xl ${getColorClasses(feature.color)} mb-6`}
                            whileHover={{ rotate: 5, scale: 1.05 }}
                            transition={{ type: "spring", stiffness: 300 }}
                          >
                            <IconComponent className="h-16 w-16" />
                          </motion.div>
                          <h3 className="text-2xl font-bold text-gray-900 mb-4">
                            See {feature.title} in Action
                          </h3>
                          <p className="text-gray-600 mb-6">
                            Watch a quick demo of how this feature works in practice
                          </p>
                          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} transition={{ type: "spring", stiffness: 300 }}>
                            <Button size="lg" className="w-full">
                              <Play className="h-5 w-5 mr-2" />
                              Watch Demo
                            </Button>
                          </motion.div>
                        </div>
                      </Card>
                    </motion.div>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Integration Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Seamless Integration
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              All features work together seamlessly. Data flows between modules 
              automatically, creating a unified compliance management experience.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Search,
                title: "Smart Data Flow",
                description: "Information automatically flows between modules, ensuring consistency and eliminating duplicate work.",
                color: "blue"
              },
              {
                icon: Eye,
                title: "Unified Dashboard",
                description: "All your compliance data in one place with intelligent insights and actionable recommendations.",
                color: "green"
              },
              {
                icon: AlertTriangle,
                title: "Proactive Alerts",
                description: "Get notified of potential issues before they become problems, with intelligent prioritization.",
                color: "purple"
              }
            ].map((item, index) => {
              const IconComponent = item.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.2, ease: "easeOut" }}
                >
                  <motion.div
                    whileHover={{ scale: 1.05, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Card className="p-6 text-center h-full">
                      <motion.div 
                        className={`p-3 rounded-lg w-fit mx-auto mb-4 ${getIntegrationColorClasses(item.color)}`}
                        whileHover={{ rotate: 5, scale: 1.1 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <IconComponent className="h-8 w-8" />
                      </motion.div>
                      <h3 className="text-xl font-semibold mb-4">{item.title}</h3>
                      <p className="text-gray-600">{item.description}</p>
                    </Card>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Ready to experience these features?
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              See how our AI-powered features can transform your compliance workflow. 
              Start with a free trial or schedule a personalized demo.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} transition={{ type: "spring", stiffness: 300 }}>
                <Button size="lg" className="text-lg px-8 py-6" onClick={() => window.location.href = '/marketing/contact'}>
                  Request a Demo
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} transition={{ type: "spring", stiffness: 300 }}>
                <Button variant="outline" size="lg" className="text-lg px-8 py-6" onClick={() => window.location.href = '/auth?mode=signup'}>
                  Start Free Trial
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <img 
                  src={protexaLogo} 
                  alt="Protexa AI Shield" 
                  className="h-6 w-6"
                />
                <span className="text-lg font-bold">Protexa AI Shield</span>
              </div>
              <p className="text-gray-400 text-sm">
                AI-powered HIPAA compliance made simple for healthcare organizations.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="/marketing/pricing" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Integrations</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="/marketing/about" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="/marketing/contact" className="hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Status</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            © 2024 Protexa AI Shield. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MarketingFeatures;
