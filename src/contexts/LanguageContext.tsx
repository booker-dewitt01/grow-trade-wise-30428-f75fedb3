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
    'dashboard.loading': 'Loading...',
    'dashboard.noCrops': 'No crops available',
    'dashboard.noBids': 'No bids received yet',
    'dashboard.noDeals': 'No deals yet',
    'dashboard.viewProfile': 'View Profile',
    'dashboard.rating': 'Rating',
    'dashboard.dealsCompleted': 'deals completed',
    
    // Farmer Dashboard
    'farmer.title': 'Farmer Dashboard',
    'farmer.myRating': 'My Rating',
    'farmer.addCrop': 'Add Crop',
    'farmer.myCrops': 'My Crops',
    'farmer.bidsReceived': 'Bids Received',
    'farmer.myDeals': 'My Deals',
    'farmer.editCrop': 'Edit',
    'farmer.deleteCrop': 'Delete',
    'farmer.noCropsMessage': 'You have not listed any crops yet.',
    'farmer.getStarted': 'Get started by adding your first crop!',
    'farmer.noBidsMessage': 'You have not received any bids yet.',
    'farmer.waitForBids': 'Wait for bidders to place bids on your crops.',
    'farmer.bidderInfo': 'Bidder Information',
    'farmer.viewBidder': 'View Bidder',
    'farmer.cropName': 'Crop',
    'farmer.bidAmount': 'Bid Amount',
    'farmer.accept': 'Accept',
    'farmer.reject': 'Reject',
    'farmer.dealStatus': 'Status',
    'farmer.farmerActions': 'Farmer Actions',
    'farmer.bidderActions': 'Bidder Actions',
    'farmer.sealDeal': 'Seal Deal',
    'farmer.completeDeal': 'Complete Deal',
    'farmer.cancelDeal': 'Cancel Deal',
    'farmer.cancelTitle': 'Cancel Deal?',
    'farmer.cancelMessage': 'Are you sure you want to cancel this deal? This action cannot be undone.',
    'farmer.cancel': 'Cancel',
    'farmer.confirmCancel': 'Yes, Cancel Deal',
    'farmer.rateUser': 'Rate User',
    'farmer.alreadyRated': 'Already Rated',
    
    // Bidder Dashboard
    'bidder.title': 'Bidder Dashboard',
    'bidder.myRating': 'My Rating',
    'bidder.availableCrops': 'Available Crops',
    'bidder.myBids': 'My Bids',
    'bidder.myDeals': 'My Deals',
    'bidder.searchPlaceholder': 'Search crops...',
    'bidder.noCropsMessage': 'No crops available at the moment.',
    'bidder.checkLater': 'Check back later for new listings.',
    'bidder.farmerInfo': 'Farmer Information',
    'bidder.viewFarmer': 'View Farmer',
    'bidder.placeBid': 'Place Bid',
    'bidder.noBidsMessage': 'You have not placed any bids yet.',
    'bidder.startBidding': 'Start bidding on available crops.',
    'bidder.bidStatus': 'Status',
    'bidder.withdrawBid': 'Withdraw',
    'bidder.farmerActions': 'Farmer Actions',
    'bidder.bidderActions': 'Bidder Actions',
    'bidder.sealDeal': 'Seal Deal',
    'bidder.completeDeal': 'Complete Deal',
    'bidder.cancelDeal': 'Cancel Deal',
    'bidder.cancelTitle': 'Cancel Deal?',
    'bidder.cancelMessage': 'Are you sure you want to cancel this deal? This action cannot be undone.',
    'bidder.cancel': 'Cancel',
    'bidder.confirmCancel': 'Yes, Cancel Deal',
    'bidder.rateUser': 'Rate User',
    'bidder.alreadyRated': 'Already Rated',
    
    // Profile Page
    'profile.title': 'My Profile',
    'profile.loading': 'Loading profile...',
    'profile.dealsCompleted': 'deals completed',
    'profile.name': 'Name',
    'profile.email': 'Email',
    'profile.emailNote': 'Email cannot be changed',
    'profile.contact': 'Contact Number',
    'profile.location': 'Location',
    'profile.dob': 'Date of Birth',
    'profile.dobNotProvided': 'Not provided',
    'profile.edit': 'Edit Profile',
    'profile.save': 'Save Changes',
    'profile.cancel': 'Cancel',
    'profile.updateSuccess': 'Profile updated successfully!',
    'profile.updateError': 'Failed to update profile',
    
    // Crop Status
    'status.placed': 'Placed',
    'status.accepted': 'Accepted',
    'status.rejected': 'Rejected',
    'status.sealed': 'Sealed',
    'status.completed': 'Completed',
    'status.cancelled': 'Cancelled',
    'status.active': 'Active',
    
    // Toast Messages
    'toast.cropDeleted': 'Crop deleted successfully',
    'toast.bidAccepted': 'Bid accepted successfully',
    'toast.bidRejected': 'Bid rejected successfully',
    'toast.dealCancelled': 'Deal cancelled successfully',
    'toast.error': 'An error occurred',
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
    'dashboard.loading': 'लोड हो रहा है...',
    'dashboard.noCrops': 'कोई फसल उपलब्ध नहीं',
    'dashboard.noBids': 'अभी तक कोई बोली प्राप्त नहीं हुई',
    'dashboard.noDeals': 'अभी तक कोई सौदा नहीं',
    'dashboard.viewProfile': 'प्रोफ़ाइल देखें',
    'dashboard.rating': 'रेटिंग',
    'dashboard.dealsCompleted': 'सौदे पूरे किए',
    
    // Farmer Dashboard
    'farmer.title': 'किसान डैशबोर्ड',
    'farmer.myRating': 'मेरी रेटिंग',
    'farmer.addCrop': 'फसल जोड़ें',
    'farmer.myCrops': 'मेरी फसलें',
    'farmer.bidsReceived': 'प्राप्त बोलियां',
    'farmer.myDeals': 'मेरे सौदे',
    'farmer.editCrop': 'संपादित करें',
    'farmer.deleteCrop': 'हटाएं',
    'farmer.noCropsMessage': 'आपने अभी तक कोई फसल सूचीबद्ध नहीं की है।',
    'farmer.getStarted': 'अपनी पहली फसल जोड़कर शुरू करें!',
    'farmer.noBidsMessage': 'आपको अभी तक कोई बोली प्राप्त नहीं हुई है।',
    'farmer.waitForBids': 'बोलीदाताओं द्वारा आपकी फसलों पर बोलियां लगाने की प्रतीक्षा करें।',
    'farmer.bidderInfo': 'बोलीदाता जानकारी',
    'farmer.viewBidder': 'बोलीदाता देखें',
    'farmer.cropName': 'फसल',
    'farmer.bidAmount': 'बोली राशि',
    'farmer.accept': 'स्वीकार करें',
    'farmer.reject': 'अस्वीकार करें',
    'farmer.dealStatus': 'स्थिति',
    'farmer.farmerActions': 'किसान क्रियाएं',
    'farmer.bidderActions': 'बोलीदाता क्रियाएं',
    'farmer.sealDeal': 'सौदा सील करें',
    'farmer.completeDeal': 'सौदा पूर्ण करें',
    'farmer.cancelDeal': 'सौदा रद्द करें',
    'farmer.cancelTitle': 'सौदा रद्द करें?',
    'farmer.cancelMessage': 'क्या आप वाकई इस सौदे को रद्द करना चाहते हैं? यह कार्रवाई पूर्ववत नहीं की जा सकती।',
    'farmer.cancel': 'रद्द करें',
    'farmer.confirmCancel': 'हां, सौदा रद्द करें',
    'farmer.rateUser': 'उपयोगकर्ता को रेट करें',
    'farmer.alreadyRated': 'पहले ही रेट किया गया',
    
    // Bidder Dashboard
    'bidder.title': 'बोलीदाता डैशबोर्ड',
    'bidder.myRating': 'मेरी रेटिंग',
    'bidder.availableCrops': 'उपलब्ध फसलें',
    'bidder.myBids': 'मेरी बोलियां',
    'bidder.myDeals': 'मेरे सौदे',
    'bidder.searchPlaceholder': 'फसलें खोजें...',
    'bidder.noCropsMessage': 'इस समय कोई फसल उपलब्ध नहीं है।',
    'bidder.checkLater': 'नई लिस्टिंग के लिए बाद में देखें।',
    'bidder.farmerInfo': 'किसान जानकारी',
    'bidder.viewFarmer': 'किसान देखें',
    'bidder.placeBid': 'बोली लगाएं',
    'bidder.noBidsMessage': 'आपने अभी तक कोई बोली नहीं लगाई है।',
    'bidder.startBidding': 'उपलब्ध फसलों पर बोली लगाना शुरू करें।',
    'bidder.bidStatus': 'स्थिति',
    'bidder.withdrawBid': 'वापस लें',
    'bidder.farmerActions': 'किसान क्रियाएं',
    'bidder.bidderActions': 'बोलीदाता क्रियाएं',
    'bidder.sealDeal': 'सौदा सील करें',
    'bidder.completeDeal': 'सौदा पूर्ण करें',
    'bidder.cancelDeal': 'सौदा रद्द करें',
    'bidder.cancelTitle': 'सौदा रद्द करें?',
    'bidder.cancelMessage': 'क्या आप वाकई इस सौदे को रद्द करना चाहते हैं? यह कार्रवाई पूर्ववत नहीं की जा सकती।',
    'bidder.cancel': 'रद्द करें',
    'bidder.confirmCancel': 'हां, सौदा रद्द करें',
    'bidder.rateUser': 'उपयोगकर्ता को रेट करें',
    'bidder.alreadyRated': 'पहले ही रेट किया गया',
    
    // Profile Page
    'profile.title': 'मेरी प्रोफ़ाइल',
    'profile.loading': 'प्रोफ़ाइल लोड हो रही है...',
    'profile.dealsCompleted': 'सौदे पूरे किए',
    'profile.name': 'नाम',
    'profile.email': 'ईमेल',
    'profile.emailNote': 'ईमेल बदला नहीं जा सकता',
    'profile.contact': 'संपर्क नंबर',
    'profile.location': 'स्थान',
    'profile.dob': 'जन्म तिथि',
    'profile.dobNotProvided': 'प्रदान नहीं किया गया',
    'profile.edit': 'प्रोफ़ाइल संपादित करें',
    'profile.save': 'परिवर्तन सहेजें',
    'profile.cancel': 'रद्द करें',
    'profile.updateSuccess': 'प्रोफ़ाइल सफलतापूर्वक अपडेट किया गया!',
    'profile.updateError': 'प्रोफ़ाइल अपडेट करने में विफल',
    
    // Crop Status
    'status.placed': 'लगाई गई',
    'status.accepted': 'स्वीकृत',
    'status.rejected': 'अस्वीकृत',
    'status.sealed': 'सील की गई',
    'status.completed': 'पूर्ण',
    'status.cancelled': 'रद्द',
    'status.active': 'सक्रिय',
    
    // Toast Messages
    'toast.cropDeleted': 'फसल सफलतापूर्वक हटाई गई',
    'toast.bidAccepted': 'बोली सफलतापूर्वक स्वीकार की गई',
    'toast.bidRejected': 'बोली सफलतापूर्वक अस्वीकार की गई',
    'toast.dealCancelled': 'सौदा सफलतापूर्वक रद्द किया गया',
    'toast.error': 'एक त्रुटि हुई',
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
