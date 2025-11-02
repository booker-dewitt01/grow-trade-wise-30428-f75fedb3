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
    'toast.welcomeBack': 'Welcome back!',
    'toast.successLogin': 'Successfully logged in',
    'toast.accountCreated': 'Account created!',
    'toast.welcomeAgriConnect': 'Welcome to AgriConnect',
    'toast.loginFailed': 'Login Failed',
    'toast.signupFailed': 'Signup Failed',
    'toast.validationError': 'Validation Error',
    'toast.unexpectedError': 'An unexpected error occurred',
    'toast.duplicateEmail': 'This email is already registered. Please log in instead.',
    'toast.mustBeLoggedIn': 'You must be logged in',
    'toast.cropUpdated': 'Crop updated successfully!',
    'toast.cropListed': 'Crop listed successfully!',
    'toast.failedToSave': 'Failed to save crop',
    'toast.chatError': 'Failed to get response. Please try again.',
    'toast.chatErrorDesc': 'Sorry, I\'m having trouble responding right now. Please try again.',
    
    // Crop Form Dialog
    'cropForm.editCrop': 'Edit Crop',
    'cropForm.addNewCrop': 'Add New Crop',
    'cropForm.updateDetails': 'Update your crop listing details',
    'cropForm.listNewCrop': 'List a new crop for bidding',
    'cropForm.crop': 'Crop',
    'cropForm.selectCrop': 'Select a crop',
    'cropForm.stock': 'Stock (Quintal)',
    'cropForm.expectedPrice': 'Expected Price (₹/Quintal)',
    'cropForm.minSaleQty': 'Minimum Sale Quantity (Quintal)',
    'cropForm.state': 'State',
    'cropForm.selectState': 'Select a state',
    'cropForm.qualityGrade': 'Quality Grade (Optional)',
    'cropForm.qualityGradePlaceholder': 'e.g., Grade A, Premium',
    'cropForm.qualityNotes': 'Quality Notes (Optional)',
    'cropForm.qualityNotesPlaceholder': 'Additional quality details...',
    'cropForm.saving': 'Saving...',
    'cropForm.updateCrop': 'Update Crop',
    'cropForm.addCrop': 'Add Crop',
    
    // Chatbot
    'chatbot.title': '🌾 KisaanSaathi',
    'chatbot.subtitle': 'Your farming companion',
    'chatbot.initialMessage': '🙏 Namaste! I\'m KisaanSaathi, your farming companion. I can help you with pricing advice, crop suggestions, and guide you through the platform. How may I assist you today?',
    'chatbot.placeholder': 'Type your message...',
    'chatbot.thinking': 'Thinking...',
    
    // Policies Page
    'policies.title': 'Platform Policies',
    'policies.subtitle': 'Our commitment to transparency and fair trading',
    'policies.generalRules': 'General Rules',
    'policies.rule1': 'All users must provide accurate and truthful information during registration',
    'policies.rule2': 'Farmers must list crops with accurate details including type, quality, and quantity',
    'policies.rule3': 'Minimum listing quantity: 50 kg for farmers',
    'policies.rule4': 'Minimum bidding quantity: 40 kg for bidders',
    'policies.rule5': 'All transactions must be completed within the platform\'s framework',
    'policies.penaltySystem': 'Penalty System',
    'policies.forFarmers': 'For Farmers:',
    'policies.farmerPenalty1': 'Cancelling an accepted bid will result in a penalty that lowers your recommendation rating',
    'policies.farmerPenalty2': 'Multiple cancellations may lead to temporary account suspension',
    'policies.farmerPenalty3': 'Providing false crop information results in immediate penalties',
    'policies.forBidders': 'For Bidders:',
    'policies.bidderPenalty1': 'Cancelling an accepted deal will incur a penalty and affect your rating',
    'policies.bidderPenalty2': 'Repeated cancellations may result in limited bidding privileges',
    'policies.bidderPenalty3': 'Placing non-serious bids is strictly prohibited',
    'policies.ratingSystem': 'Rating System',
    'policies.ratingDesc1': 'Ratings are based on successful transactions, reliability, and quality of products/services',
    'policies.ratingDesc2': 'Higher ratings improve visibility in AI recommendations',
    'policies.ratingDesc3': 'Ratings update automatically based on completed transactions and user behavior',
    'policies.ratingDesc4': 'Users can rebuild their ratings through consistent positive behavior',
    'policies.privacySecurity': 'Privacy & Security',
    'policies.privacy1': 'All personal information is encrypted and stored securely',
    'policies.privacy2': 'Contact details are shared only after mutual agreement on deals',
    'policies.privacy3': 'We never share your data with third parties without consent',
    'policies.privacy4': 'Users can request data deletion at any time',
    'policies.lastUpdated': 'Last updated: October 2025',
    'policies.contactSupport': 'For questions or concerns, please contact our support team',
    
    // Dashboard Messages
    'dashboard.penaltyWarning': 'Cancelling an accepted bid will result in a penalty that lowers your recommendation rating',
    'dashboard.noBidsInfo': 'Bids will appear here once bidders place offers on your crops',
    'dashboard.confirmDeleteCrop': 'Are you sure you want to delete this crop?',
    'dashboard.cancelAcceptedBidWarning': 'Cancelling an accepted bid will result in a penalty. Continue?',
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
    'toast.welcomeBack': 'वापसी पर स्वागत है!',
    'toast.successLogin': 'सफलतापूर्वक लॉग इन किया गया',
    'toast.accountCreated': 'खाता बनाया गया!',
    'toast.welcomeAgriConnect': 'AgriConnect में आपका स्वागत है',
    'toast.loginFailed': 'लॉगिन विफल',
    'toast.signupFailed': 'साइन अप विफल',
    'toast.validationError': 'सत्यापन त्रुटि',
    'toast.unexpectedError': 'एक अप्रत्याशित त्रुटि हुई',
    'toast.duplicateEmail': 'यह ईमेल पहले से पंजीकृत है। कृपया लॉग इन करें।',
    'toast.mustBeLoggedIn': 'आपको लॉग इन होना चाहिए',
    'toast.cropUpdated': 'फसल सफलतापूर्वक अपडेट की गई!',
    'toast.cropListed': 'फसल सफलतापूर्वक सूचीबद्ध की गई!',
    'toast.failedToSave': 'फसल सहेजने में विफल',
    'toast.chatError': 'प्रतिक्रिया प्राप्त करने में विफल। कृपया पुनः प्रयास करें।',
    'toast.chatErrorDesc': 'क्षमा करें, मुझे अभी प्रतिक्रिया देने में परेशानी हो रही है। कृपया पुनः प्रयास करें।',
    
    // Crop Form Dialog
    'cropForm.editCrop': 'फसल संपादित करें',
    'cropForm.addNewCrop': 'नई फसल जोड़ें',
    'cropForm.updateDetails': 'अपनी फसल लिस्टिंग विवरण अपडेट करें',
    'cropForm.listNewCrop': 'बोली के लिए एक नई फसल सूचीबद्ध करें',
    'cropForm.crop': 'फसल',
    'cropForm.selectCrop': 'एक फसल चुनें',
    'cropForm.stock': 'स्टॉक (क्विंटल)',
    'cropForm.expectedPrice': 'अपेक्षित मूल्य (₹/क्विंटल)',
    'cropForm.minSaleQty': 'न्यूनतम बिक्री मात्रा (क्विंटल)',
    'cropForm.state': 'राज्य',
    'cropForm.selectState': 'एक राज्य चुनें',
    'cropForm.qualityGrade': 'गुणवत्ता ग्रेड (वैकल्पिक)',
    'cropForm.qualityGradePlaceholder': 'उदा., ग्रेड ए, प्रीमियम',
    'cropForm.qualityNotes': 'गुणवत्ता नोट्स (वैकल्पिक)',
    'cropForm.qualityNotesPlaceholder': 'अतिरिक्त गुणवत्ता विवरण...',
    'cropForm.saving': 'सहेजा जा रहा है...',
    'cropForm.updateCrop': 'फसल अपडेट करें',
    'cropForm.addCrop': 'फसल जोड़ें',
    
    // Chatbot
    'chatbot.title': '🌾 किसान साथी',
    'chatbot.subtitle': 'आपका खेती साथी',
    'chatbot.initialMessage': '🙏 नमस्ते! मैं किसान साथी हूं, आपका खेती साथी। मैं आपको मूल्य निर्धारण सलाह, फसल सुझाव और मंच के माध्यम से मार्गदर्शन करने में मदद कर सकता हूं। आज मैं आपकी कैसे सहायता कर सकता हूं?',
    'chatbot.placeholder': 'अपना संदेश टाइप करें...',
    'chatbot.thinking': 'सोच रहा हूं...',
    
    // Policies Page
    'policies.title': 'मंच नीतियां',
    'policies.subtitle': 'पारदर्शिता और निष्पक्ष व्यापार के प्रति हमारी प्रतिबद्धता',
    'policies.generalRules': 'सामान्य नियम',
    'policies.rule1': 'सभी उपयोगकर्ताओं को पंजीकरण के दौरान सटीक और सत्य जानकारी प्रदान करनी चाहिए',
    'policies.rule2': 'किसानों को प्रकार, गुणवत्ता और मात्रा सहित सटीक विवरण के साथ फसलों को सूचीबद्ध करना चाहिए',
    'policies.rule3': 'किसानों के लिए न्यूनतम सूची मात्रा: 50 किग्रा',
    'policies.rule4': 'बोलीदाताओं के लिए न्यूनतम बोली मात्रा: 40 किग्रा',
    'policies.rule5': 'सभी लेनदेन मंच की रूपरेखा के भीतर पूरे किए जाने चाहिए',
    'policies.penaltySystem': 'दंड प्रणाली',
    'policies.forFarmers': 'किसानों के लिए:',
    'policies.farmerPenalty1': 'स्वीकृत बोली को रद्द करने से दंड लगेगा जो आपकी अनुशंसा रेटिंग को कम करेगा',
    'policies.farmerPenalty2': 'कई रद्दीकरण से अस्थायी खाता निलंबन हो सकता है',
    'policies.farmerPenalty3': 'गलत फसल जानकारी प्रदान करने से तत्काल दंड लगता है',
    'policies.forBidders': 'बोलीदाताओं के लिए:',
    'policies.bidderPenalty1': 'स्वीकृत सौदे को रद्द करने से दंड लगेगा और आपकी रेटिंग प्रभावित होगी',
    'policies.bidderPenalty2': 'बार-बार रद्दीकरण से सीमित बोली विशेषाधिकार हो सकते हैं',
    'policies.bidderPenalty3': 'गैर-गंभीर बोलियां लगाना सख्ती से प्रतिबंधित है',
    'policies.ratingSystem': 'रेटिंग प्रणाली',
    'policies.ratingDesc1': 'रेटिंग सफल लेनदेन, विश्वसनीयता और उत्पादों/सेवाओं की गुणवत्ता पर आधारित हैं',
    'policies.ratingDesc2': 'उच्च रेटिंग AI अनुशंसाओं में दृश्यता में सुधार करती है',
    'policies.ratingDesc3': 'रेटिंग पूर्ण लेनदेन और उपयोगकर्ता व्यवहार के आधार पर स्वचालित रूप से अपडेट होती है',
    'policies.ratingDesc4': 'उपयोगकर्ता लगातार सकारात्मक व्यवहार के माध्यम से अपनी रेटिंग को पुनर्निर्मित कर सकते हैं',
    'policies.privacySecurity': 'गोपनीयता और सुरक्षा',
    'policies.privacy1': 'सभी व्यक्तिगत जानकारी एन्क्रिप्ट की गई है और सुरक्षित रूप से संग्रहीत है',
    'policies.privacy2': 'संपर्क विवरण केवल सौदों पर आपसी समझौते के बाद साझा किए जाते हैं',
    'policies.privacy3': 'हम आपकी सहमति के बिना आपका डेटा तीसरे पक्षों के साथ कभी साझा नहीं करते',
    'policies.privacy4': 'उपयोगकर्ता किसी भी समय डेटा हटाने का अनुरोध कर सकते हैं',
    'policies.lastUpdated': 'अंतिम अपडेट: अक्टूबर 2025',
    'policies.contactSupport': 'प्रश्नों या चिंताओं के लिए, कृपया हमारी सहायता टीम से संपर्क करें',
    
    // Dashboard Messages
    'dashboard.penaltyWarning': 'स्वीकृत बोली को रद्द करने से दंड लगेगा जो आपकी अनुशंसा रेटिंग को कम करेगा',
    'dashboard.noBidsInfo': 'बोलीदाताओं द्वारा आपकी फसलों पर प्रस्ताव लगाने के बाद बोलियां यहां दिखाई देंगी',
    'dashboard.confirmDeleteCrop': 'क्या आप वाकई इस फसल को हटाना चाहते हैं?',
    'dashboard.cancelAcceptedBidWarning': 'स्वीकृत बोली को रद्द करने से दंड लगेगा। जारी रखें?',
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
