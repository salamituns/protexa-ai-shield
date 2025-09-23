-- Create the risk_assessment_questions table
CREATE TABLE IF NOT EXISTS public.risk_assessment_questions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    assessment_type TEXT NOT NULL DEFAULT 'hipaa',
    category TEXT NOT NULL,
    question_text TEXT NOT NULL,
    citation TEXT,
    question_order INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.risk_assessment_questions ENABLE ROW LEVEL SECURITY;

-- Create policies for questions
CREATE POLICY "Users can view assessment questions" 
ON public.risk_assessment_questions 
FOR SELECT 
USING (true);

-- Insert 35 HIPAA questions
INSERT INTO public.risk_assessment_questions (assessment_type, category, question_text, citation, question_order)
VALUES
    -- ADMINISTRATIVE SAFEGUARDS (12)
    ('hipaa', 'Administrative Safeguards', 'Does your organization have a designated HIPAA Security Officer?', '164.308(a)(2)', 1),
    ('hipaa', 'Administrative Safeguards', 'Are security management processes documented and reviewed regularly?', '164.308(a)(1)', 2),
    ('hipaa', 'Administrative Safeguards', 'Do you have workforce security policies to authorize and supervise staff?', '164.308(a)(3)', 3),
    ('hipaa', 'Administrative Safeguards', 'Is there a process for information access management?', '164.308(a)(4)', 4),
    ('hipaa', 'Administrative Safeguards', 'Do you have a formal security awareness and training program?', '164.308(a)(5)', 5),
    ('hipaa', 'Administrative Safeguards', 'Are there clear security incident procedures?', '164.308(a)(6)', 6),
    ('hipaa', 'Administrative Safeguards', 'Do you have a contingency plan for emergencies?', '164.308(a)(7)', 7),
    ('hipaa', 'Administrative Safeguards', 'Is there periodic evaluation of HIPAA compliance?', '164.308(a)(8)', 8),
    ('hipaa', 'Administrative Safeguards', 'Are business associate agreements in place?', '164.308(b)(1)', 9),
    ('hipaa', 'Administrative Safeguards', 'Do you have sanctions policies for workforce violations?', '164.308(a)(1)(ii)(C)', 10),
    ('hipaa', 'Administrative Safeguards', 'Are risk analyses conducted regularly?', '164.308(a)(1)(ii)(A)', 11),
    ('hipaa', 'Administrative Safeguards', 'Do you document remediation of identified risks?', '164.308(a)(1)(ii)(B)', 12),

    -- PHYSICAL SAFEGUARDS (8)
    ('hipaa', 'Physical Safeguards', 'Do you have facility access controls for physical security?', '164.310(a)(1)', 13),
    ('hipaa', 'Physical Safeguards', 'Are workstation use policies defined?', '164.310(b)', 14),
    ('hipaa', 'Physical Safeguards', 'Are workstation security measures in place?', '164.310(c)', 15),
    ('hipaa', 'Physical Safeguards', 'Do you have device and media controls for hardware and data disposal?', '164.310(d)(1)', 16),
    ('hipaa', 'Physical Safeguards', 'Are backups stored securely off-site?', '164.310(d)(2)(iii)', 17),
    ('hipaa', 'Physical Safeguards', 'Is there a process to track hardware and media movement?', '164.310(d)(2)(ii)', 18),
    ('hipaa', 'Physical Safeguards', 'Do you maintain logs for facility access?', '164.310(a)(2)(iii)', 19),
    ('hipaa', 'Physical Safeguards', 'Is visitor access to secure areas controlled?', '164.310(a)(2)(ii)', 20),

    -- TECHNICAL SAFEGUARDS (15)
    ('hipaa', 'Technical Safeguards', 'Is unique user identification implemented for all system users?', '164.312(a)(2)(i)', 21),
    ('hipaa', 'Technical Safeguards', 'Is there an emergency access procedure?', '164.312(a)(2)(ii)', 22),
    ('hipaa', 'Technical Safeguards', 'Are automatic logoff policies enforced?', '164.312(a)(2)(iii)', 23),
    ('hipaa', 'Technical Safeguards', 'Is encryption implemented for data at rest?', '164.312(a)(2)(iv)', 24),
    ('hipaa', 'Technical Safeguards', 'Is encryption implemented for data in transit?', '164.312(e)(1)', 25),
    ('hipaa', 'Technical Safeguards', 'Do you maintain audit controls for systems containing ePHI?', '164.312(b)', 26),
    ('hipaa', 'Technical Safeguards', 'Is integrity control in place to ensure ePHI is not altered?', '164.312(c)(1)', 27),
    ('hipaa', 'Technical Safeguards', 'Do you have authentication procedures for access to ePHI?', '164.312(d)', 28),
    ('hipaa', 'Technical Safeguards', 'Are access logs reviewed regularly?', '164.312(b)', 29),
    ('hipaa', 'Technical Safeguards', 'Is remote access secured with VPN or equivalent?', '164.312(e)(2)(i)', 30),
    ('hipaa', 'Technical Safeguards', 'Are mobile devices encrypted and access-controlled?', '164.312(a)(1)', 31),
    ('hipaa', 'Technical Safeguards', 'Are firewalls and intrusion detection systems in place?', '164.312(e)(2)(ii)', 32),
    ('hipaa', 'Technical Safeguards', 'Do you have measures against malware and ransomware?', '164.308(a)(5)(ii)(B)', 33),
    ('hipaa', 'Technical Safeguards', 'Is multi-factor authentication enforced for admin users?', '164.312(d)', 34),
    ('hipaa', 'Technical Safeguards', 'Are system configurations regularly updated and patched?', '164.308(a)(8)', 35);

-- Create trigger for updated_at
CREATE TRIGGER update_risk_assessment_questions_updated_at
BEFORE UPDATE ON public.risk_assessment_questions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();