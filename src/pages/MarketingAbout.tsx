import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import protexaLogo from "@/assets/protexa-logo.png";
import { 
  Heart,
  Users, 
  ArrowRight,
  Check,
  Award,
  Lock,
  Brain,
  Target,
  Zap,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Clock,
  FileText,
  TrendingUp,
  Star
} from "lucide-react";

const MarketingAbout = () => {
  const values = [
    {
      icon: Heart,
      title: "Care-First Approach",
      description: "We believe technology should enhance patient care, not complicate it. Every feature is designed with the caregiver and patient in mind."
    },
    {
      icon: Lock,
      title: "Security by Design",
      description: "HIPAA compliance isn't just a feature—it's built into every aspect of our platform from the ground up."
    },
    {
      icon: Brain,
      title: "Intelligent Innovation",
      description: "We leverage cutting-edge AI to solve real problems, making complex compliance tasks simple and automated."
    },
    {
      icon: Users,
      title: "Human-Centered",
      description: "Behind every line of code is a commitment to supporting healthcare professionals who dedicate their lives to helping others."
    }
  ];

  const team = [
    {
      name: "Dr. Sarah Chen",
      role: "Co-Founder & CEO",
      bio: "Former healthcare administrator with 15+ years in compliance management. Led HIPAA implementation at three major health systems.",
      image: "/api/placeholder/150/150"
    },
    {
      name: "Michael Rodriguez",
      role: "Co-Founder & CTO",
      bio: "AI/ML engineer with expertise in healthcare data privacy. Previously led AI initiatives at two healthcare technology companies.",
      image: "/api/placeholder/150/150"
    },
    {
      name: "Dr. Jennifer Walsh",
      role: "Head of Compliance",
      bio: "HIPAA expert and former auditor with 20+ years experience. Ensures our platform meets the highest compliance standards.",
      image: "/api/placeholder/150/150"
    },
    {
      name: "David Kim",
      role: "Head of Product",
      bio: "Product leader with deep experience in healthcare software. Focused on creating intuitive, user-friendly experiences.",
      image: "/api/placeholder/150/150"
    }
  ];

  const stats = [
    { number: "500+", label: "Healthcare Organizations" },
    { number: "99.9%", label: "Uptime Guarantee" },
    { number: "50%", label: "Time Saved on Compliance" },
    { number: "24/7", label: "Support Available" }
  ];

  const certifications = [
    {
      name: "HIPAA Compliant",
      description: "Fully compliant with all HIPAA security and privacy requirements",
      icon: Lock
    },
    {
      name: "SOC2 Type II",
      description: "Certified for security, availability, and confidentiality",
      icon: Lock
    },
    {
      name: "ISO 27001",
      description: "International standard for information security management",
      icon: Award
    },
    {
      name: "HITRUST CSF",
      description: "Comprehensive framework for healthcare information security",
      icon: FileText
    }
  ];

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
              <a href="/marketing/features" className="text-gray-600 hover:text-gray-900 transition-colors">Features</a>
              <a href="/marketing/pricing" className="text-gray-600 hover:text-gray-900 transition-colors">Pricing</a>
              <a href="/marketing/about" className="text-blue-600 font-medium">About</a>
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
                <Heart className="h-4 w-4 mr-2" />
                Our Story
              </Badge>
            </motion.div>
            
            <motion.h1 
              className="text-4xl md:text-6xl font-bold text-gray-900 mb-6"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            >
              Why We Built{" "}
              <motion.span 
                className="text-blue-600"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.8, ease: "easeOut" }}
              >
                Protexa AI Shield
              </motion.span>
            </motion.h1>
            
            <motion.p 
              className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            >
              We've seen compliance teams struggle with endless spreadsheets, manual reports, 
              and confusing audit prep. Our mission is to give organizations an AI-powered 
              compliance copilot—fast, accurate, and built with HIPAA privacy at its core.
            </motion.p>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Our Mission
              </h2>
              <p className="text-lg text-gray-600 mb-6">
                We help healthcare organizations spend less time on administrative compliance 
                tasks and more time on what matters most—providing excellent patient care.
              </p>
              <p className="text-lg text-gray-600 mb-8">
                After years of working in healthcare compliance, we realized that existing 
                solutions were either too complex, too expensive, or too generic. We built 
                Protexa AI Shield to be the compliance platform we wished we had.
              </p>
              <div className="space-y-4">
                <div className="flex items-start">
                  <Check className="h-6 w-6 text-green-500 mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Built by Healthcare Professionals</h3>
                    <p className="text-gray-600">Our team has decades of combined experience in healthcare compliance and technology.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Check className="h-6 w-6 text-green-500 mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">AI-Powered, Human-Centered</h3>
                    <p className="text-gray-600">We use AI to handle the complexity while keeping the human touch in healthcare.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Check className="h-6 w-6 text-green-500 mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Privacy by Design</h3>
                    <p className="text-gray-600">HIPAA compliance isn't an afterthought—it's built into every aspect of our platform.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <Card className="p-8">
                <div className="text-center">
                  <div className="inline-flex p-4 bg-blue-100 rounded-2xl mb-6">
                    <Target className="h-12 w-12 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    Our Impact
                  </h3>
                  <div className="grid grid-cols-2 gap-6">
                    {stats.map((stat, index) => (
                      <div key={index} className="text-center">
                        <div className="text-3xl font-bold text-blue-600 mb-2">
                          {stat.number}
                        </div>
                        <div className="text-sm text-gray-600">
                          {stat.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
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
              Our Values
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              These core values guide everything we do, from product development 
              to customer support.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => {
              const IconComponent = value.icon;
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
                    <Card className="p-6 text-center h-full">
                      <motion.div 
                        className="inline-flex p-3 bg-blue-100 rounded-lg mb-4"
                        whileHover={{ rotate: 5 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <IconComponent className="h-8 w-8 text-blue-600" />
                      </motion.div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-4">
                        {value.title}
                      </h3>
                      <p className="text-gray-600">
                        {value.description}
                      </p>
                    </Card>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Meet Our Team
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Healthcare professionals and technology experts working together 
              to solve real compliance challenges.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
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
                  <Card className="p-6 text-center h-full">
                    <motion.div 
                      className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center"
                      whileHover={{ scale: 1.1 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <Users className="h-12 w-12 text-gray-400" />
                    </motion.div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {member.name}
                    </h3>
                    <p className="text-blue-600 font-medium mb-4">
                      {member.role}
                    </p>
                    <p className="text-gray-600 text-sm">
                      {member.bio}
                    </p>
                  </Card>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications Section */}
      <section className="py-20 bg-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Trusted & Certified
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We maintain the highest standards of security and compliance 
              to protect your sensitive healthcare data.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {certifications.map((cert, index) => {
              const IconComponent = cert.icon;
              return (
                <Card key={index} className="p-6 text-center">
                  <div className="inline-flex p-3 bg-white rounded-lg mb-4 shadow-sm">
                    <IconComponent className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {cert.name}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {cert.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Our Story
            </h2>
            <p className="text-xl text-gray-600">
              How we came to build the compliance platform healthcare needed
            </p>
          </div>

          <div className="space-y-12">
            <div className="flex items-start space-x-6">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold">1</span>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  The Problem We Lived
                </h3>
                <p className="text-gray-600">
                  As healthcare administrators, we spent countless hours on manual compliance tasks. 
                  We watched our teams struggle with outdated tools, missed deadlines, and the constant 
                  fear of compliance violations. We knew there had to be a better way.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-6">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold">2</span>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  The Solution We Built
                </h3>
                <p className="text-gray-600">
                  We combined our healthcare expertise with cutting-edge AI technology to create 
                  a platform that automates compliance tasks while maintaining the human touch 
                  that healthcare requires. Every feature is designed by people who understand 
                  the real challenges of healthcare compliance.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-6">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold">3</span>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  The Impact We're Making
                </h3>
                <p className="text-gray-600">
                  Today, hundreds of healthcare organizations trust Protexa AI Shield to manage 
                  their compliance. We've helped them save thousands of hours, reduce errors, 
                  and focus on what they do best—caring for patients. And we're just getting started.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-900">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to join our mission?
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            Let's work together to make healthcare compliance simpler, 
            more efficient, and more effective.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="text-lg px-8 py-6" onClick={() => window.location.href = '/auth?mode=signup'}>
              Start Free Trial
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-6 text-white border-white hover:bg-white hover:text-gray-900" onClick={() => window.location.href = '/marketing/contact'}>
              <Phone className="mr-2 h-5 w-5" />
              Contact Us
            </Button>
          </div>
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
                <li><a href="#about" className="hover:text-white transition-colors">About</a></li>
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

export default MarketingAbout;
