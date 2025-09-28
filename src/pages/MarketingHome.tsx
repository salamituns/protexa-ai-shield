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
  BarChart3
} from "lucide-react";

const MarketingHome = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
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
              <a href="/marketing/features" className="text-gray-600 hover:text-gray-900 transition-colors">Features</a>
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
      <section className="relative py-20 lg:py-32 overflow-hidden">
        {/* Animated background gradient */}
        <motion.div 
          className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50"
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
                AI-Powered HIPAA Compliance
              </Badge>
            </motion.div>
            
            <motion.h1 
              className="text-4xl md:text-6xl font-bold text-gray-900 mb-6"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            >
              AI-Powered HIPAA Compliance,{" "}
              <motion.span 
                className="text-blue-600"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.8, ease: "easeOut" }}
              >
                Simplified
              </motion.span>
            </motion.h1>
            
            <motion.p 
              className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            >
              Cut audit prep time in half, reduce compliance errors, and stay ahead with 
              intelligent automation. Built for healthcare professionals who value both 
              security and efficiency.
            </motion.p>
            
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Button size="lg" className="text-lg px-8 py-6" onClick={() => window.location.href = '/marketing/contact'}>
                  Request a Demo
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Button variant="outline" size="lg" className="text-lg px-8 py-6" onClick={() => window.location.href = '/auth?mode=signup'}>
                  Start Free Trial
                </Button>
              </motion.div>
            </motion.div>
            
            <motion.p 
              className="text-sm text-gray-500 mt-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.8, ease: "easeOut" }}
            >
              No credit card required • 14-day free trial • Setup in minutes
            </motion.p>
          </div>
        </div>
      </section>

      {/* Problem Section */}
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
              Compliance is Complex. We Make It Simple.
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Manual HIPAA compliance drains time and resources. Audits are stressful, 
              evidence is scattered, and errors are costly. Our platform turns compliance 
              into a streamlined, intelligent process—so you can focus on care, not paperwork.
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Clock,
                color: "text-red-500",
                title: "Time Wasted on Manual Audits",
                description: "Hours spent on repetitive compliance tasks that could be automated with intelligent AI assistance."
              },
              {
                icon: FileText,
                color: "text-amber-500",
                title: "Risk of Human Error",
                description: "Manual processes lead to missed requirements and costly compliance violations that could be prevented."
              },
              {
                icon: CheckCircle,
                color: "text-green-500",
                title: "Costly Penalties & Inefficiency",
                description: "Non-compliance fines and inefficient processes drain resources that should be focused on patient care."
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
                    whileHover={{ 
                      scale: 1.05,
                      boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
                    }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Card className="text-center p-8 h-full">
                      <motion.div
                        initial={{ scale: 0 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: index * 0.2 + 0.3, ease: "easeOut" }}
                      >
                        <IconComponent className={`h-12 w-12 ${item.color} mx-auto mb-4`} />
                      </motion.div>
                      <h3 className="text-xl font-semibold mb-4">{item.title}</h3>
                      <p className="text-gray-600">
                        {item.description}
                      </p>
                    </Card>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section id="features" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Your AI Compliance Copilot
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Five powerful AI modules working together to transform your compliance workflow
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Brain,
                color: "bg-blue-100",
                iconColor: "text-blue-600",
                title: "Risk Assessment AI",
                description: "Smart gap analysis with instant task creation. Automatically maps your current state to HIPAA requirements.",
                features: ["Automated gap analysis", "Confidence scoring", "Instant task creation"]
              },
              {
                icon: FileText,
                color: "bg-green-100",
                iconColor: "text-green-600",
                title: "Evidence AI",
                description: "OCR + auto-classification of documents. Upload PDFs and images, we extract and link to the right requirements.",
                features: ["OCR document processing", "Auto-classification", "Smart linking"]
              },
              {
                icon: FileText,
                color: "bg-purple-100",
                iconColor: "text-purple-600",
                title: "Reports AI",
                description: "Auto-generate audit-ready reports in minutes, not weeks. Executive summaries with auto-generated citations.",
                features: ["Executive summaries", "Auto-generated citations", "Audit-ready format"]
              },
              {
                icon: CheckCircle,
                color: "bg-orange-100",
                iconColor: "text-orange-600",
                title: "Tasks AI",
                description: "Priority scoring, assignment, and natural language tasks. Turn findings into actionable, prioritized work items.",
                features: ["Priority scoring", "Smart assignment", "Natural language tasks"]
              },
              {
                icon: BarChart3,
                color: "bg-indigo-100",
                iconColor: "text-indigo-600",
                title: "Dashboard AI",
                description: "Monitor compliance health with anomaly detection and trend analysis. Stay ahead of potential issues.",
                features: ["Anomaly detection", "Trend analysis", "Proactive alerts"]
              }
            ].map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1, ease: "easeOut" }}
                >
                  <motion.div
                    whileHover={{ 
                      scale: 1.05,
                      boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
                    }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Card className="p-6 h-full">
                      <CardHeader className="pb-4">
                        <motion.div 
                          className="flex items-center space-x-3"
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5, delay: index * 0.1 + 0.2 }}
                        >
                          <motion.div 
                            className={`p-2 ${feature.color} rounded-lg`}
                            whileHover={{ rotate: 5 }}
                            transition={{ type: "spring", stiffness: 300 }}
                          >
                            <IconComponent className={`h-6 w-6 ${feature.iconColor}`} />
                          </motion.div>
                          <CardTitle className="text-lg">{feature.title}</CardTitle>
                        </motion.div>
                      </CardHeader>
                      <CardContent>
                        <motion.p 
                          className="text-gray-600 mb-4"
                          initial={{ opacity: 0 }}
                          whileInView={{ opacity: 1 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5, delay: index * 0.1 + 0.3 }}
                        >
                          {feature.description}
                        </motion.p>
                        <motion.ul 
                          className="space-y-2 text-sm text-gray-500"
                          initial={{ opacity: 0 }}
                          whileInView={{ opacity: 1 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5, delay: index * 0.1 + 0.4 }}
                        >
                          {feature.features.map((item, featureIndex) => (
                            <motion.li 
                              key={featureIndex}
                              className="flex items-center"
                              initial={{ opacity: 0, x: -10 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.3, delay: index * 0.1 + 0.5 + featureIndex * 0.1 }}
                            >
                              <Check className="h-4 w-4 text-green-500 mr-2" />
                              {item}
                            </motion.li>
                          ))}
                        </motion.ul>
                      </CardContent>
                    </Card>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-20 bg-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="text-center"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.blockquote 
              className="text-2xl md:text-3xl font-medium text-gray-900 mb-8"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            >
              "Finally, a compliance tool that feels proactive instead of painful."
            </motion.blockquote>
            <motion.div 
              className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-8"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
            >
              <motion.div 
                className="flex items-center space-x-2"
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.3, delay: 0.6 + i * 0.1, ease: "easeOut" }}
                    >
                      <Star className="h-5 w-5 text-yellow-400 fill-current" />
                    </motion.div>
                  ))}
                </div>
                <span className="text-gray-600">4.9/5 from healthcare professionals</span>
              </motion.div>
              <motion.div 
                className="text-sm text-gray-500"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.8, ease: "easeOut" }}
              >
                HIPAA Compliant • SOC2 Certified • Enterprise Security
              </motion.div>
            </motion.div>
          </motion.div>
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
              Ready to see AI-powered compliance in action?
            </h2>
            <motion.p 
              className="text-xl text-gray-600 mb-8"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            >
              Join healthcare organizations already using Protexa AI Shield to 
              streamline their compliance processes.
            </motion.p>
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Button size="lg" className="text-lg px-8 py-6" onClick={() => window.location.href = '/marketing/contact'}>
                  Request a Demo
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Button variant="outline" size="lg" className="text-lg px-8 py-6" onClick={() => window.location.href = '/auth?mode=signup'}>
                  Start Free Trial
                </Button>
              </motion.div>
            </motion.div>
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
              <li><a href="/marketing/features" className="hover:text-white transition-colors">Features</a></li>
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

export default MarketingHome;
