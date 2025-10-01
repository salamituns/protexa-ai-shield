import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import protexaLogo from "@/assets/protexa-logo.png";
import { 
  Check, 
  X,
  ArrowRight,
  Star,
  Users,
  FileText,
  Brain,
  Zap,
  Lock,
  Phone,
  Mail
} from "lucide-react";

const MarketingPricing = () => {
  const plans = [
    {
      name: "Starter",
      description: "Perfect for small healthcare practices",
      price: "Free",
      period: "14-day trial",
      features: [
        "Up to 5 users",
        "Basic risk assessments",
        "Document upload (10 files)",
        "Standard reports",
        "Email support",
        "Basic AI features"
      ],
      limitations: [
        "Limited to 5 assessments per month",
        "Basic report templates only",
        "No advanced analytics"
      ],
      cta: "Start Free Trial",
      popular: false,
      color: "gray"
    },
    {
      name: "Pro",
      description: "Ideal for growing healthcare organizations",
      price: "$199",
      period: "per month",
      features: [
        "Up to 25 users",
        "Full AI-powered assessments",
        "Unlimited document uploads",
        "Advanced AI reports",
        "Priority support",
        "All AI features included",
        "Custom report templates",
        "Advanced analytics",
        "API access",
        "Team collaboration tools"
      ],
      limitations: [],
      cta: "Start Pro Trial",
      popular: true,
      color: "blue"
    },
    {
      name: "Enterprise",
      description: "For large healthcare systems",
      price: "Custom",
      period: "contact sales",
      features: [
        "Unlimited users",
        "Custom AI model training",
        "White-label solution",
        "Dedicated support manager",
        "Custom integrations",
        "Advanced security controls",
        "SLA guarantees",
        "On-premise deployment option",
        "Custom compliance frameworks",
        "24/7 phone support"
      ],
      limitations: [],
      cta: "Contact Sales",
      popular: false,
      color: "purple"
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      gray: "border-gray-200",
      blue: "border-blue-200 ring-2 ring-blue-100",
      purple: "border-purple-200"
    };
    return colors[color as keyof typeof colors] || colors.gray;
  };

  const getButtonVariant = (color: string) => {
    return color === "blue" ? "default" : "outline";
  };

  const faqs = [
    {
      question: "What's included in the free trial?",
      answer: "The free trial includes access to all Pro features for 14 days. No credit card required. You can create up to 5 assessments and upload 10 documents to test the platform."
    },
    {
      question: "Can I change plans anytime?",
      answer: "Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately, and we'll prorate any billing differences."
    },
    {
      question: "Is my data secure?",
      answer: "Absolutely. We're HIPAA compliant, SOC2 Type II certified, and use enterprise-grade encryption. Your data is never used to train our AI models."
    },
    {
      question: "Do you offer custom pricing?",
      answer: "Yes, we offer custom pricing for Enterprise customers with specific needs. Contact our sales team to discuss your requirements."
    },
    {
      question: "What support is included?",
      answer: "Starter includes email support, Pro includes priority support, and Enterprise includes dedicated support with SLA guarantees and 24/7 phone support."
    },
    {
      question: "Can I integrate with existing systems?",
      answer: "Yes, we offer API access and custom integrations for Pro and Enterprise customers. We can integrate with most healthcare management systems."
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
              <a href="/marketing/pricing" className="text-blue-600 font-medium">Pricing</a>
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
      <section className="py-20 bg-gradient-to-b from-blue-50 to-white overflow-hidden">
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
                <Zap className="h-4 w-4 mr-2" />
                Simple, Transparent Pricing
              </Badge>
            </motion.div>
            
            <motion.h1 
              className="text-4xl md:text-6xl font-bold text-gray-900 mb-6"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            >
              Choose Your{" "}
              <motion.span 
                className="text-blue-600"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.8, ease: "easeOut" }}
              >
                Compliance Plan
              </motion.span>
            </motion.h1>
            
            <motion.p 
              className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            >
              Start with a free trial, then choose the plan that fits your organization. 
              All plans include our core AI features with no hidden fees.
            </motion.p>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2, ease: "easeOut" }}
              >
                <motion.div
                  whileHover={{ 
                    scale: plan.popular ? 1.05 : 1.02,
                    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
                  }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Card 
                    className={`relative ${getColorClasses(plan.color)} ${plan.popular ? 'scale-105' : ''}`}
                  >
                    {plan.popular && (
                      <motion.div 
                        className="absolute -top-4 left-1/2 transform -translate-x-1/2"
                        initial={{ opacity: 0, y: -20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: index * 0.2 + 0.3 }}
                      >
                        <Badge className="bg-blue-600 text-white px-4 py-1">
                          <Star className="h-3 w-3 mr-1" />
                          Most Popular
                        </Badge>
                      </motion.div>
                    )}
                    
                    <CardHeader className="text-center pb-8">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: index * 0.2 + 0.2 }}
                      >
                        <CardTitle className="text-2xl font-bold text-gray-900 mb-2">
                          {plan.name}
                        </CardTitle>
                        <p className="text-gray-600 mb-4">{plan.description}</p>
                        <div className="mb-4">
                          <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                          <span className="text-gray-600 ml-2">{plan.period}</span>
                        </div>
                      </motion.div>
                      
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <Button 
                          size="lg" 
                          variant={getButtonVariant(plan.color)}
                          className="w-full"
                          onClick={() => {
                            if (plan.name === "Starter") {
                              window.location.href = '/auth?mode=signup';
                            } else if (plan.name === "Pro") {
                              window.location.href = '/auth?mode=signup&plan=pro';
                            } else {
                              window.location.href = '/marketing/contact';
                            }
                          }}
                        >
                          {plan.cta}
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </motion.div>
                    </CardHeader>

                    <CardContent className="pt-0">
                      <motion.div 
                        className="space-y-4"
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: index * 0.2 + 0.4 }}
                      >
                        <h4 className="font-semibold text-gray-900">What's included:</h4>
                        <ul className="space-y-3">
                          {plan.features.map((feature, featureIndex) => (
                            <motion.li 
                              key={featureIndex} 
                              className="flex items-start"
                              initial={{ opacity: 0, x: -10 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.3, delay: index * 0.2 + 0.5 + featureIndex * 0.05 }}
                            >
                              <Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                              <span className="text-gray-600 text-sm">{feature}</span>
                            </motion.li>
                          ))}
                        </ul>
                        
                        {plan.limitations.length > 0 && (
                          <motion.div 
                            className="pt-4 border-t"
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.2 + 0.6 }}
                          >
                            <h4 className="font-semibold text-gray-900 mb-3">Limitations:</h4>
                            <ul className="space-y-2">
                              {plan.limitations.map((limitation, limitationIndex) => (
                                <motion.li 
                                  key={limitationIndex} 
                                  className="flex items-start"
                                  initial={{ opacity: 0, x: -10 }}
                                  whileInView={{ opacity: 1, x: 0 }}
                                  viewport={{ once: true }}
                                  transition={{ duration: 0.3, delay: index * 0.2 + 0.7 + limitationIndex * 0.05 }}
                                >
                                  <X className="h-4 w-4 text-gray-400 mr-3 mt-0.5 flex-shrink-0" />
                                  <span className="text-gray-500 text-sm">{limitation}</span>
                                </motion.li>
                              ))}
                            </ul>
                          </motion.div>
                        )}
                      </motion.div>
                    </CardContent>
                  </Card>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Comparison */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Compare All Features
            </h2>
            <p className="text-xl text-gray-600">
              See exactly what's included in each plan
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full bg-white rounded-lg shadow-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-4 px-6 font-semibold text-gray-900">Features</th>
                  <th className="text-center py-4 px-6 font-semibold text-gray-900">Starter</th>
                  <th className="text-center py-4 px-6 font-semibold text-blue-600">Pro</th>
                  <th className="text-center py-4 px-6 font-semibold text-purple-600">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr>
                  <td className="py-4 px-6 font-medium text-gray-900">Users</td>
                  <td className="text-center py-4 px-6 text-gray-600">Up to 5</td>
                  <td className="text-center py-4 px-6 text-gray-600">Up to 25</td>
                  <td className="text-center py-4 px-6 text-gray-600">Unlimited</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-gray-900">AI Risk Assessments</td>
                  <td className="text-center py-4 px-6">
                    <Check className="h-5 w-5 text-green-500 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="h-5 w-5 text-green-500 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="h-5 w-5 text-green-500 mx-auto" />
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-gray-900">Document Processing</td>
                  <td className="text-center py-4 px-6 text-gray-600">10 files</td>
                  <td className="text-center py-4 px-6 text-gray-600">Unlimited</td>
                  <td className="text-center py-4 px-6 text-gray-600">Unlimited</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-gray-900">AI Reports</td>
                  <td className="text-center py-4 px-6">
                    <Check className="h-5 w-5 text-green-500 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="h-5 w-5 text-green-500 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="h-5 w-5 text-green-500 mx-auto" />
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-gray-900">Advanced Analytics</td>
                  <td className="text-center py-4 px-6">
                    <X className="h-5 w-5 text-gray-400 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="h-5 w-5 text-green-500 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="h-5 w-5 text-green-500 mx-auto" />
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-gray-900">API Access</td>
                  <td className="text-center py-4 px-6">
                    <X className="h-5 w-5 text-gray-400 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="h-5 w-5 text-green-500 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="h-5 w-5 text-green-500 mx-auto" />
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-gray-900">Custom Integrations</td>
                  <td className="text-center py-4 px-6">
                    <X className="h-5 w-5 text-gray-400 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <X className="h-5 w-5 text-gray-400 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="h-5 w-5 text-green-500 mx-auto" />
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-gray-900">Support</td>
                  <td className="text-center py-4 px-6 text-gray-600">Email</td>
                  <td className="text-center py-4 px-6 text-gray-600">Priority</td>
                  <td className="text-center py-4 px-6 text-gray-600">24/7 Phone</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Frequently Asked Questions
            </h2>
            <p className="text-xl text-gray-600">
              Everything you need to know about our pricing and plans
            </p>
          </div>

          <div className="space-y-8">
            {faqs.map((faq, index) => (
              <Card key={index} className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  {faq.question}
                </h3>
                <p className="text-gray-600">
                  {faq.answer}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to get started?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join healthcare organizations already using Protexa AI Shield 
            to streamline their compliance processes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="text-lg px-8 py-6" onClick={() => window.location.href = '/auth?mode=signup'}>
              Start Free Trial
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-6 text-white border-white hover:bg-white hover:text-blue-600" onClick={() => window.location.href = '/marketing/contact'}>
              <Phone className="mr-2 h-5 w-5" />
              Contact Sales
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
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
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

export default MarketingPricing;
