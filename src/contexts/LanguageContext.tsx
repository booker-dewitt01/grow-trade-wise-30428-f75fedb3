import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'hi';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.profile': 'Profile',
    'nav.logout': 'Logout',
    
    // Landing Page
    'landing.hero.title': 'Empowering Farmers.\nConnecting Bidders.\nGrowing Together.',
    'landing.hero.subtitle': 'AI-powered platform where transparency meets agriculture',
    'landing.getStarted': 'Get Started',
    'landing.signIn': 'Sign In / Login',
    'landing.whyChoose': 'Why Choose AgriConnect?',
    'landing.whyChoose.subtitle': 'Bridging the gap between farmers and buyers with AI intelligence',
    'landing.farmers.title': 'For Farmers',
    'landing.farmers.desc': 'List your crops, receive hidden bids, and get AI recommendations for optimal pricing and timing',
    'landing.bidders.title': 'For Bidders',
    'landing.bidders.desc': 'Browse quality crops, place competitive bids, and discover opportunities with AI insights',
    'landing.trust.title': 'Trust & Transparency',
    'landing.trust.desc': 'Rating system, secure transactions, and fair penalties ensure accountability for all',
    
    // Auth Page
    'auth.signup': 'Sign Up',
    'auth.login': 'Login',
    'auth.fullName': 'Full Name',
    'auth.email': 'Email',
    'auth.contactNumber': 'Contact Number',
    'auth.state': 'State',
    'auth.dateOfBirth': 'Date of Birth',
    'auth.password': 'Password (min 8 characters)',
    'auth.confirmPassword': 'Confirm Password',
    'auth.iAm': 'I am a',
    'auth.farmer': 'Farmer',
    'auth.bidder': 'Bidder',
    'auth.createAccount': 'Create Account',
    'auth.creating': 'Creating Account...',
    'auth.loggingIn': 'Logging in...',
    'auth.terms': 'By continuing, you agree to our',
    'auth.termsLink': 'Terms & Policies',
    
    // Services Page
    'services.title': 'Our Services',
    'services.subtitle': 'Access our AI-powered tools to help you make better farming decisions',
    'services.chatbot.title': 'AI Chatbot Assistant',
    'services.chatbot.desc': 'Get instant answers about farming practices, crop management, and platform guidance from our AI assistant KisaanSaathi.',
    'services.predictor.title': 'Crop Price Predictor',
    'services.predictor.desc': 'Get AI-powered price predictions for your crops based on current market trends and historical data.',
    'services.more.title': 'Want to access more features?',
    'services.more.desc': 'Sign up to list crops, receive bids, and connect with buyers or farmers',
    
    // Dashboard Common
    'dashboard.posted': 'Posted:',
    'dashboard.quantity': 'Quantity:',
    'dashboard.price': 'Price:',
    'dashboard.location': 'Location:',
    'dashboard.quintals': 'quintals',
    'dashboard.perQuintal': '/quintal',
  },
  hi: {
    // Navigation
    'nav.home': 'होम',
    'nav.profile': 'प्रोफ़ाइल',
    'nav.logout': 'लॉग आउट',
    
    // Landing Page
    'landing.hero.title': 'किसानों को सशक्त बनाना।\nबोलीदाताओं को जोड़ना।\nसाथ मिलकर बढ़ना।',
    'landing.hero.subtitle': 'AI-संचालित मंच जहां पारदर्शिता कृषि से मिलती है',
    'landing.getStarted': 'शुरू करें',
    'landing.signIn': 'साइन इन / लॉगिन',
    'landing.whyChoose': 'AgriConnect क्यों चुनें?',
    'landing.whyChoose.subtitle': 'AI बुद्धिमत्ता के साथ किसानों और खरीदारों के बीच की खाई को पाटना',
    'landing.farmers.title': 'किसानों के लिए',
    'landing.farmers.desc': 'अपनी फसलें सूचीबद्ध करें, गुप्त बोलियां प्राप्त करें, और इष्टतम मूल्य निर्धारण और समय के लिए AI सिफारिशें प्राप्त करें',
    'landing.bidders.title': 'बोलीदाताओं के लिए',
    'landing.bidders.desc': 'गुणवत्ता वाली फसलें ब्राउज़ करें, प्रतिस्पर्धी बोलियां लगाएं, और AI अंतर्दृष्टि के साथ अवसरों की खोज करें',
    'landing.trust.title': 'विश्वास और पारदर्शिता',
    'landing.trust.desc': 'रेटिंग प्रणाली, सुरक्षित लेनदेन और उचित दंड सभी के लिए जवाबदेही सुनिश्चित करते हैं',
    
    // Auth Page
    'auth.signup': 'साइन अप',
    'auth.login': 'लॉगिन',
    'auth.fullName': 'पूरा नाम',
    'auth.email': 'ईमेल',
    'auth.contactNumber': 'संपर्क नंबर',
    'auth.state': 'राज्य',
    'auth.dateOfBirth': 'जन्म तिथि',
    'auth.password': 'पासवर्ड (न्यूनतम 8 अक्षर)',
    'auth.confirmPassword': 'पासवर्ड की पुष्टि करें',
    'auth.iAm': 'मैं हूँ',
    'auth.farmer': 'किसान',
    'auth.bidder': 'बोलीदाता',
    'auth.createAccount': 'खाता बनाएं',
    'auth.creating': 'खाता बनाया जा रहा है...',
    'auth.loggingIn': 'लॉग इन हो रहा है...',
    'auth.terms': 'जारी रखने से, आप हमारी सहमति देते हैं',
    'auth.termsLink': 'नियम और शर्तें',
    
    // Services Page
    'services.title': 'हमारी सेवाएं',
    'services.subtitle': 'बेहतर खेती के निर्णय लेने में मदद के लिए हमारे AI-संचालित उपकरणों तक पहुंचें',
    'services.chatbot.title': 'AI चैटबॉट सहायक',
    'services.chatbot.desc': 'हमारे AI सहायक किसान साथी से खेती की प्रथाओं, फसल प्रबंधन और मंच मार्गदर्शन के बारे में तत्काल उत्तर प्राप्त करें।',
    'services.predictor.title': 'फसल मूल्य भविष्यवक्ता',
    'services.predictor.desc': 'वर्तमान बाजार रुझानों और ऐतिहासिक डेटा के आधार पर अपनी फसलों के लिए AI-संचालित मूल्य पूर्वानुमान प्राप्त करें।',
    'services.more.title': 'अधिक सुविधाओं तक पहुंचना चाहते हैं?',
    'services.more.desc': 'फसलें सूचीबद्ध करने, बोलियां प्राप्त करने और खरीदारों या किसानों से जुड़ने के लिए साइन अप करें',
    
    // Dashboard Common
    'dashboard.posted': 'पोस्ट किया:',
    'dashboard.quantity': 'मात्रा:',
    'dashboard.price': 'मूल्य:',
    'dashboard.location': 'स्थान:',
    'dashboard.quintals': 'क्विंटल',
    'dashboard.perQuintal': '/क्विंटल',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    return (saved === 'hi' ? 'hi' : 'en') as Language;
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations['en']] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};
