import { DietaryTag, Language } from '../types/menu';

export interface TranslationStrings {
  langLabel: string;
  langShort: string;
  allCategories: string;
  allFilters: string;
  filterLabels: Record<DietaryTag, string>;
  searchPlaceholder: string;
  clearSearch: string;
  wifiLabel: string;
  wifiCopied: string;
  vatShort: string;
  serviceShort: string;
  taxesNote: string;
  exploreMenu: string;
  addToList: string;
  inYourList: string;
  soldOut: string;
  inStock: string;
  available: string;
  myOrderList: string;
  itemsCount: string;
  itemSingle: string;
  emptyListTitle: string;
  emptyListBody: string;
  browseMenu: string;
  subtotal: string;
  vat: string;
  serviceCharge: string;
  estimatedTotal: string;
  showToWaiter: string;
  exitWaiterView: string;
  waiterBannerTitle: string;
  waiterBannerSubtitle: string;
  tableNumberPlaceholder: string;
  tableNumberLabel: string;
  orderNoteLabel: string;
  orderNotePlaceholder: string;
  clearList: string;
  fiscalNotice: string;
  localListNotice: string;
  noResultsTitle: string;
  noResultsBody: string;
  resetFilters: string;
  minutesShort: string;
  managerModeActive: string;
  logout: string;
  settings: string;
  categories: string;
  addDish: string;
  firebaseSetup: string;
  adminLoginTitle: string;
  adminLoginSubtitle: string;
  emailLabel: string;
  passwordLabel: string;
  signInFirebase: string;
  orDivider: string;
  demoPinLabel: string;
  demoPinHint: string;
  demoAdminLogin: string;
  invalidPin: string;
  firebaseNotConfigured: string;
  editHotelSettings: string;
  hotelName: string;
  hotelSubtitle: string;
  hotelLocation: string;
  logoUrlLabel: string;
  logoUploadLabel: string;
  wifiNetworkLabel: string;
  wifiPasswordLabel: string;
  vatRateLabel: string;
  serviceRateLabel: string;
  currencyLabel: string;
  saveChanges: string;
  cancel: string;
  resetDemoData: string;
  confirmResetData: string;
  manageCategories: string;
  addCategory: string;
  editCategory: string;
  deleteCategory: string;
  confirmDeleteCategory: string;
  categoryOrder: string;
  addNewDish: string;
  editDish: string;
  deleteDish: string;
  confirmDeleteDish: string;
  dishName: string;
  dishDescription: string;
  dishCategory: string;
  dishPrice: string;
  dishPrepMinutes: string;
  imageUrlLabel: string;
  uploadImagePreview: string;
  removeImage: string;
  dietaryTagsLabel: string;
  availabilityLabel: string;
  saveDish: string;
  englishLabel: string;
  amharicLabel: string;
  sidamuLabel: string;
  footerRights: string;
  footerLocation: string;
  managerAccess: string;
  savedNotice: string;
  addedToListNotice: string;
  dayMode: string;
  nightMode: string;
  close: string;
  remove: string;
  quantity: string;
  dishesCount: string;
  signatureSectionNote: string;
  requiredField: string;
  firebaseGuideTitle: string;
  firebaseGuideDesc: string;
  storageStatusLocal: string;
  storageStatusCloud: string;
  copySnippet: string;
  snippetCopied: string;
  pricesIncludeVatLabel: string;
  includedVat: string;
  vatInclusiveNotice: string;
  subgroupLabel: string;
  optionalLabel: string;
}

export const TRANSLATIONS: Record<Language, TranslationStrings> = {
  en: {
    langLabel: 'English',
    langShort: 'EN',
    allCategories: 'All',
    allFilters: 'All',
    filterLabels: {
      vegan: 'Fasting / Vegan',
      spicy: 'Spicy',
      chefs_special: "Chef's Special",
      beverage: 'Beverages',
    },
    searchPlaceholder: 'Search dishes, ingredients, or drinks...',
    clearSearch: 'Clear',
    wifiLabel: 'Wi-Fi',
    wifiCopied: 'Wi-Fi password copied',
    vatShort: 'VAT',
    serviceShort: 'Service',
    taxesNote: 'All Prices Include 15% VAT · 15% VAT ያካተተ መሆኑን እንገልጻለን',
    exploreMenu: 'Browse Menu',
    addToList: 'Add',
    inYourList: 'In List',
    soldOut: 'Sold Out',
    inStock: 'In Stock',
    available: 'Available',
    myOrderList: 'My Order List',
    itemsCount: 'items',
    itemSingle: 'item',
    emptyListTitle: 'Your order list is empty',
    emptyListBody: 'Tap Add on any dish or drink to prepare your list before calling the waiter.',
    browseMenu: 'Explore Menu',
    subtotal: 'Subtotal',
    vat: 'VAT',
    serviceCharge: 'Service Charge',
    estimatedTotal: 'Estimated Total',
    showToWaiter: 'Show to Waiter',
    exitWaiterView: 'Back to Edit',
    waiterBannerTitle: 'Ready for Table Service',
    waiterBannerSubtitle: 'Please show this screen to your waiter to place your official order.',
    tableNumberLabel: 'Table / Room Number (Optional)',
    tableNumberPlaceholder: 'e.g. Terrace 04 or Suite 208',
    orderNoteLabel: 'Special Requests',
    orderNotePlaceholder: 'Allergies, spice level, or serving preferences...',
    clearList: 'Clear List',
    fiscalNotice: 'Final fiscal receipt will be issued by your server upon ordering.',
    localListNotice: 'Saved only on this device. No online order is submitted.',
    noResultsTitle: 'No matching dishes found',
    noResultsBody: 'Try another search term or switch the dietary filter back to All.',
    resetFilters: 'Show All Dishes',
    minutesShort: 'min',
    managerModeActive: 'Manager Mode Active',
    logout: 'Logout',
    settings: 'Settings',
    categories: 'Categories',
    addDish: 'Add Dish',
    firebaseSetup: 'Firebase',
    adminLoginTitle: 'Manager Access',
    adminLoginSubtitle: 'Authorized manager and staff access only.',
    emailLabel: 'Manager Email',
    passwordLabel: 'Password',
    signInFirebase: 'Sign In with Firebase',
    orDivider: 'or email sign in',
    demoPinLabel: 'Manager PIN',
    demoPinHint: 'Enter your private PIN code',
    demoAdminLogin: 'Unlock',
    invalidPin: 'Incorrect PIN. Please try again.',
    firebaseNotConfigured:
      'Firebase config is not connected yet. Use your Manager PIN to sign in.',
    editHotelSettings: 'Hotel Settings',
    hotelName: 'Hotel Name',
    hotelSubtitle: 'Subtitle',
    hotelLocation: 'Location',
    logoUrlLabel: 'Logo Image URL',
    logoUploadLabel: 'Upload Logo File',
    wifiNetworkLabel: 'Wi-Fi Network Name',
    wifiPasswordLabel: 'Wi-Fi Password',
    vatRateLabel: 'VAT Rate (%)',
    serviceRateLabel: 'Service Charge (%)',
    currencyLabel: 'Currency Code',
    saveChanges: 'Save Changes',
    cancel: 'Cancel',
    resetDemoData: 'Restore Sample Menu',
    confirmResetData: 'Restore the default Pinna International Hotel sample menu and settings?',
    manageCategories: 'Manage Categories',
    addCategory: 'Add Category',
    editCategory: 'Edit Category',
    deleteCategory: 'Delete',
    confirmDeleteCategory: 'Delete this category and move its dishes to Uncategorized / remove them?',
    categoryOrder: 'Display Order',
    addNewDish: 'Add Menu Item',
    editDish: 'Edit Menu Item',
    deleteDish: 'Delete Item',
    confirmDeleteDish: 'Remove this dish from the menu?',
    dishName: 'Dish Name',
    dishDescription: 'Description',
    dishCategory: 'Category',
    dishPrice: 'Price (ETB)',
    dishPrepMinutes: 'Prep Time (min)',
    imageUrlLabel: 'Image URL',
    uploadImagePreview: 'Upload Photo',
    removeImage: 'Remove Photo',
    dietaryTagsLabel: 'Dietary & Feature Tags',
    availabilityLabel: 'Availability Status',
    saveDish: 'Save Dish',
    englishLabel: 'English (EN)',
    amharicLabel: 'Amharic (አማርኛ)',
    sidamuLabel: 'Sidamu Afoo',
    footerRights: 'Pinna International Hotel. All rights reserved.',
    footerLocation: 'Hawassa, Sidama Region, Ethiopia',
    managerAccess: 'Manager Login',
    savedNotice: 'Changes saved',
    addedToListNotice: 'Added to your list',
    dayMode: 'Day Mode',
    nightMode: 'Night Mode',
    close: 'Close',
    remove: 'Remove',
    quantity: 'Qty',
    dishesCount: 'dishes',
    signatureSectionNote: 'Prepared fresh to order',
    requiredField: 'Please fill in the required fields.',
    firebaseGuideTitle: 'Firebase v10+ Connection Guide',
    firebaseGuideDesc:
      'Hotel Pinna menu data syncs live from Firebase Cloud Firestore. Every guest QR code scan runs in its own isolated memory session with zero local disk persistence.',
    storageStatusLocal: 'Local Storage Mode (Ready for Firebase)',
    storageStatusCloud: 'Connected to Firebase Firestore',
    copySnippet: 'Copy Config Template',
    snippetCopied: 'Template copied',
    pricesIncludeVatLabel: 'Listed menu prices already include VAT',
    includedVat: 'Includes VAT',
    vatInclusiveNotice: 'All prices include 15% VAT',
    subgroupLabel: 'Sub-section (e.g. Starters, Soup, Veal, Chicken)',
    optionalLabel: 'Optional',
  },
  am: {
    langLabel: 'አማርኛ',
    langShort: 'አማ',
    allCategories: 'ሁሉም',
    allFilters: 'ሁሉም',
    filterLabels: {
      vegan: 'የጾም / ቪጋን',
      spicy: 'ቅመማ ቅመም',
      chefs_special: 'የሼፍ ልዩ',
      beverage: 'መጠጦች',
    },
    searchPlaceholder: 'ምግብ፣ ንጥረ ነገር ወይም መጠጥ ይፈልጉ...',
    clearSearch: 'አጽዳ',
    wifiLabel: 'ዋይ-ፋይ',
    wifiCopied: 'የዋይ-ፋይ ፓስወርድ ተቀድቷል',
    vatShort: 'ቫት',
    serviceShort: 'አገልግሎት',
    taxesNote: 'ሁሉም ዋጋዎች 15% VAT ያካተቱ ናቸው',
    exploreMenu: 'ሜኑውን ይመልከቱ',
    addToList: 'ጨምር',
    inYourList: 'በዝርዝሩ ውስጥ',
    soldOut: 'አልቋል',
    inStock: 'አለ',
    available: 'ይገኛል',
    myOrderList: 'የትዕዛዝ ዝርዝሬ',
    itemsCount: 'እቃዎች',
    itemSingle: 'እቃ',
    emptyListTitle: 'የትዕዛዝ ዝርዝርዎ ባዶ ነው',
    emptyListBody: 'አስተናጋጅ ከመጥራትዎ በፊት የሚፈልጉትን ምግብ ወይም መጠጥ "ጨምር" የሚለውን በመንካት ይምረጡ።',
    browseMenu: 'ሜኑ ይመልከቱ',
    subtotal: 'ንዑስ ድምር',
    vat: 'ተ.እ.ታ (ቫት)',
    serviceCharge: 'የአገልግሎት ክፍያ',
    estimatedTotal: 'ግምታዊ ጠቅላላ ድምር',
    showToWaiter: 'ለአስተናጋጅ አሳይ',
    exitWaiterView: 'ወደ ማስተካከያ ተመለስ',
    waiterBannerTitle: 'ለትዕዛዝ ዝግጁ ነው',
    waiterBannerSubtitle: 'ትዕዛዝዎን ለማስመዝገብ ይህንን ስክሪን ለአስተናጋጅዎ ያሳዩ።',
    tableNumberLabel: 'የጠረጴዛ / የክፍል ቁጥር (አማራጭ)',
    tableNumberPlaceholder: 'ምሳሌ፡ ቴራስ 04 ወይም ክፍል 208',
    orderNoteLabel: 'ልዩ ትዕዛዝ',
    orderNotePlaceholder: 'አለርጂ፣ የቅመም መጠን ወይም ሌላ ምርጫ...',
    clearList: 'ዝርዝር አጽዳ',
    fiscalNotice: 'ትክክለኛው የፊስካል ደረሰኝ ትዕዛዝዎ ሲመዘገብ በአስተናጋጁ ይሰጥዎታል።',
    localListNotice: 'በዚህ ስልክ ላይ ብቻ ተቀምጧል። በኢንተርኔት ትዕዛዝ አይላክም።',
    noResultsTitle: 'ተዛማጅ ምግብ አልተገኘም',
    noResultsBody: 'ሌላ ቃል ይፈልጉ ወይም የማጣሪያ ምርጫውን ወደ ሁሉም ይመልሱ።',
    resetFilters: 'ሁሉንም ምግቦች አሳይ',
    minutesShort: 'ደቂቃ',
    managerModeActive: 'የማኔጀር ሁኔታ ንቁ ነው',
    logout: 'ውጣ',
    settings: 'ቅንብሮች',
    categories: 'ምድቦች',
    addDish: 'ምግብ ጨምር',
    firebaseSetup: 'ፋየርቤዝ',
    adminLoginTitle: 'የማኔጀር መግቢያ',
    adminLoginSubtitle: 'ሜኑውን ለማስተዳደር በFirebase ይግቡ ወይም የዴሞ ፒን ያስገቡ።',
    emailLabel: 'የማኔጀር ኢሜይል',
    passwordLabel: 'የይለፍ ቃል',
    signInFirebase: 'በFirebase ግባ',
    orDivider: 'ወይም ፈጣን የዴሞ መግቢያ',
    demoPinLabel: 'የማናጀር ፒን',
    demoPinHint: 'ሚስጥራዊ ፒን ቁጥርዎን ያስገቡ',
    demoAdminLogin: 'ግባ',
    invalidPin: 'የተሳሳተ ፒን። እባክዎ እንደገና ይሞክሩ።',
    firebaseNotConfigured:
      'Firebase ገና አልተገናኘም። እባክዎ በማናጀር ፒንዎ ይግቡ።',
    editHotelSettings: 'የሆቴል ቅንብሮች',
    hotelName: 'የሆቴል ስም',
    hotelSubtitle: 'ንዑስ ርዕስ',
    hotelLocation: 'አድራሻ',
    logoUrlLabel: 'የሎጎ ምስል ሊንክ',
    logoUploadLabel: 'ሎጎ ፋይል ጫን',
    wifiNetworkLabel: 'የዋይ-ፋይ ስም',
    wifiPasswordLabel: 'የዋይ-ፋይ ፓስወርድ',
    vatRateLabel: 'የቫት መጠን (%)',
    serviceRateLabel: 'የአገልግሎት ክፍያ (%)',
    currencyLabel: 'ምንዛሪ',
    saveChanges: 'ለውጦችን አስቀምጥ',
    cancel: 'ሰርዝ',
    resetDemoData: 'ናሙና ሜኑ መልስ',
    confirmResetData: 'የፒና ኢንተርናሽናል ሆቴል ነባሪ ናሙና ሜኑ እና ቅንብሮች ይመለሱ?',
    manageCategories: 'ምድቦችን አስተዳድር',
    addCategory: 'ምድብ ጨምር',
    editCategory: 'ምድብ አርትዕ',
    deleteCategory: 'ሰርዝ',
    confirmDeleteCategory: 'ይህንን ምድብ እና በውስጡ ያሉትን ምግቦች መሰረዝ ይፈልጋሉ?',
    categoryOrder: 'የማሳያ ቅደም ተከተል',
    addNewDish: 'አዲስ ምግብ ጨምር',
    editDish: 'ምግብ አርትዕ',
    deleteDish: 'ምግብ ሰርዝ',
    confirmDeleteDish: 'ይህንን ምግብ ከሜኑው መሰረዝ ይፈልጋሉ?',
    dishName: 'የምግብ ስም',
    dishDescription: 'መግለጫ',
    dishCategory: 'ምድብ',
    dishPrice: 'ዋጋ (ብር)',
    dishPrepMinutes: 'የዝግጅት ጊዜ (ደቂቃ)',
    imageUrlLabel: 'የምስል ሊንክ',
    uploadImagePreview: 'ፎቶ ጫን',
    removeImage: 'ፎቶ አስወግድ',
    dietaryTagsLabel: 'የምግብ መለያዎች',
    availabilityLabel: 'አቅርቦት ሁኔታ',
    saveDish: 'ምግብ አስቀምጥ',
    englishLabel: 'እንግሊዝኛ (EN)',
    amharicLabel: 'አማርኛ (AM)',
    sidamuLabel: 'ሲዳሙ አፎ (SID)',
    footerRights: 'ፒና ኢንተርናሽናል ሆቴል። መብቱ በህግ የተጠበቀ ነው።',
    footerLocation: 'ሀዋሳ፣ ሲዳማ ክልል፣ ኢትዮጵያ',
    managerAccess: 'የማኔጀር መግቢያ',
    savedNotice: 'ተቀምጧል',
    addedToListNotice: 'ወደ ዝርዝርዎ ተጨምሯል',
    dayMode: 'የቀን ሁኔታ',
    nightMode: 'የማታ ሁኔታ',
    close: 'ዝጋ',
    remove: 'አስወግድ',
    quantity: 'ብዛት',
    dishesCount: 'ምግቦች',
    signatureSectionNote: 'ትኩስ በትዕዛዝ የሚዘጋጅ',
    requiredField: 'እባክዎ አስፈላጊዎቹን መስኮች ይሙሉ።',
    firebaseGuideTitle: 'የFirebase v10+ ማገናኛ መመሪያ',
    firebaseGuideDesc:
      'የሆቴል ፒና ሜኑ በቀጥታ ከFirebase Cloud Firestore ይገናኛል። እያንዳንዱ የQR scan ለአንድ ሰው ብቻ የተነጠለ ነው — ምንም መረጃ በlocal disk ውስጥ አይቀመጥም።',
    storageStatusLocal: 'የLocal Storage ሁኔታ (ለFirebase ዝግጁ)',
    storageStatusCloud: 'ከFirebase Firestore ጋር ተገናኝቷል',
    copySnippet: 'የኮንፊግ ናሙና ቅዳ',
    snippetCopied: 'ናሙናው ተቀድቷል',
    pricesIncludeVatLabel: 'የተዘረዘሩት ዋጋዎች ቫትን ያካትታሉ',
    includedVat: 'የተካተተ ቫት',
    vatInclusiveNotice: '15% VAT ያካተተ መሆኑን እንገልጻለን',
    subgroupLabel: 'ንዑስ ምድብ (ምሳሌ፡ ሰላጣ፣ ሾርባ፣ የጥጃ ሥጋ፣ ዶሮ)',
    optionalLabel: 'አማራጭ',
  },
  sid: {
    langLabel: 'Sidaamu Afoo',
    langShort: 'SID',
    allCategories: 'Baala',
    allFilters: 'Baala',
    filterLabels: {
      vegan: 'Xoomu / Vegan',
      spicy: 'Qumaawe',
      chefs_special: 'Sheefu Baxxo',
      beverage: 'Agate',
    },
    searchPlaceholder: 'Sagale, kashsho woy agate hasi...',
    clearSearch: 'Huni',
    wifiLabel: 'Wi-Fi',
    wifiCopied: 'Wi-Fi qulfi qophaamino',
    vatShort: 'VAT',
    serviceShort: 'Owaante',
    taxesNote: 'Baala waagu 15% VAT amadino',
    exploreMenu: 'Meenoo Lai',
    addToList: 'Ledi',
    inYourList: 'Taranokki giddo',
    soldOut: 'Guwamino',
    inStock: 'No',
    available: 'No',
    myOrderList: 'Hajajo Tarree',
    itemsCount: 'udduunne',
    itemSingle: 'udduunne',
    emptyListTitle: 'Hajajo tarreki mullaati',
    emptyListBody: 'Owaataancho woshshitara albaanni hasiratto sagale woy agate "Ledi" yite doori.',
    browseMenu: 'Meenoo Lai',
    subtotal: 'Siiqichu Xaphooma',
    vat: 'VAT (15%)',
    serviceCharge: 'Owaantete Waaga',
    estimatedTotal: 'Xaphooma Waaga',
    showToWaiter: 'Owaataanchoho Leellishi',
    exitWaiterView: 'Biddi Assate Higgi',
    waiterBannerTitle: 'Hajajoho Qixxaawino',
    waiterBannerSubtitle: 'Hajajo maareekisate konne iskiiriine owaataanchoho leellishi.',
    tableNumberLabel: 'Xaraphiiza / Kiflete Kiiro (Dooro)',
    tableNumberPlaceholder: 'Lawishsha: Terrace 04 woy Suite 208',
    orderNoteLabel: 'Baxxino Hajajo',
    orderNotePlaceholder: 'Allerjii, qumaawe bikkira woy wole dooro...',
    clearList: 'Tarre Huni',
    fiscalNotice: 'Tirtino fiskaale rasiite hajajo maareekisantanno yannara owaataanchu uyanno.',
    localListNotice: 'Konni silke calla giddo suuqamino. Onlaayine hajajo disoyinanni.',
    noResultsTitle: 'Xaaddino sagale diaffinoonni',
    noResultsBody: 'Wole qaale hasi woy dooro Baala yitannote qoli.',
    resetFilters: 'Baala Sagale Leellishi',
    minutesShort: 'daq',
    managerModeActive: 'Maanejaru Gara Loosaancho',
    logout: 'Fuli',
    settings: 'Qinaawa',
    categories: 'Gartuwa',
    addDish: 'Sagale Ledi',
    firebaseSetup: 'Firebase',
    adminLoginTitle: 'Maanejaru Eoo',
    adminLoginSubtitle: 'Meenoo gashshate fajjamino PIN eessi.',
    emailLabel: 'Maanejaru Imeele',
    passwordLabel: 'Saaliqu Qaale',
    signInFirebase: 'Firebase nni Eii',
    orDivider: 'woy imeelinni eii',
    demoPinLabel: 'Maanaajeru PIN',
    demoPinHint: 'Maaxamino PIN kiiroki eessi',
    demoAdminLogin: 'Fani',
    invalidPin: 'Soqqamino PIN. Marre fonqoli.',
    firebaseNotConfigured:
      'Firebase xaate dixaxamino. Maanaajeru PIN horoonsiri.',
    editHotelSettings: 'Hoteelu Qinaawa',
    hotelName: 'Hoteelu Suuma',
    hotelSubtitle: 'Cinaanchu Umo',
    hotelLocation: 'Base',
    logoUrlLabel: 'Loogo Misilu Linke',
    logoUploadLabel: 'Loogo Faayile Eessi',
    wifiNetworkLabel: 'Wi-Fi Suuma',
    wifiPasswordLabel: 'Wi-Fi Qulfe',
    vatRateLabel: 'VAT (%)',
    serviceRateLabel: 'Owaantete Waaga (%)',
    currencyLabel: 'Woxe',
    saveChanges: 'Soorro Suuqi',
    cancel: 'Aguri',
    resetDemoData: 'Lawishshu Meenoo Qoli',
    confirmResetData: 'Pinna International Hotel lawishshu meenoonna qinaawa qola hasiratto?',
    manageCategories: 'Gartuwa Gashshi',
    addCategory: 'Garte Ledi',
    editCategory: 'Garte Biddi Assi',
    deleteCategory: 'Huni',
    confirmDeleteCategory: 'Tenne gartenna giddosita sagale huna hasiratto?',
    categoryOrder: 'Leellishate Diru',
    addNewDish: 'Haaro Sagale Ledi',
    editDish: 'Sagale Biddi Assi',
    deleteDish: 'Sagale Huni',
    confirmDeleteDish: 'Tenne sagale meenootenni huna hasiratto?',
    dishName: 'Sagalete Suuma',
    dishDescription: 'Xawishsha',
    dishCategory: 'Garte',
    dishPrice: 'Waaga (ETB)',
    dishPrepMinutes: 'Qixxaawate Yanna (daq)',
    imageUrlLabel: 'Misilu Linke',
    uploadImagePreview: 'Footo Eessi',
    removeImage: 'Footo Huni',
    dietaryTagsLabel: 'Sagalete Malaatuwa',
    availabilityLabel: 'Afamate Gara',
    saveDish: 'Sagale Suuqi',
    englishLabel: 'English (EN)',
    amharicLabel: 'Amharic (አማርኛ)',
    sidamuLabel: 'Sidaamu Afoo',
    footerRights: 'Pinna International Hotel. Qooqate qorophamino.',
    footerLocation: 'Hawaasa, Sidaamu Qoqqowo, Itophiya',
    managerAccess: 'Maanejaru Eoo',
    savedNotice: 'Suuqamino',
    addedToListNotice: 'Tarrekira ledaamino',
    dayMode: 'Barru Gara',
    nightMode: 'Hashshu Gara',
    close: 'Cufi',
    remove: 'Huni',
    quantity: 'Kiiro',
    dishesCount: 'sagale',
    signatureSectionNote: 'Hajajo garinni haaro qixxaawanno',
    requiredField: 'Minaannu baycho wonshi.',
    firebaseGuideTitle: 'Firebase v10+ Xaaxate Biddissa',
    firebaseGuideDesc:
      'Hotel Pinna meenoo Firebase Cloud Firestore giddo xaaxamino. Mittu mittunku QR scan mittu manchirawa calla baxxino.',
    storageStatusLocal: 'Local Storage Gara (Firebasera Qixxaawino)',
    storageStatusCloud: 'Firebase Firestore ledo xaaxamino',
    copySnippet: 'Config Lawishsha Qophaawi',
    snippetCopied: 'Lawishshu qophaamino',
    pricesIncludeVatLabel: 'Meenoo waagu VAT amadino',
    includedVat: 'Amadino VAT',
    vatInclusiveNotice: 'Baala waagu 15% VAT amadino',
    subgroupLabel: 'Cinachu Garte (Lawishsha: Starters, Soup, Veal, Chicken)',
    optionalLabel: 'Dooro',
  },
};

export function pickText(text: { en: string; am: string; sid: string } | undefined, lang: Language): string {
  if (!text) return '';
  return text[lang] || text.en || text.am || text.sid || '';
}
