import { createContext, useContext } from 'react'

export interface Language {
  code: 'en' | 'hi' | 'mr'
  name: string
  nativeName: string
  flag: string
  rtl: boolean
}

export const languages: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸', rtl: false },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', rtl: false },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', flag: '🇮🇳', rtl: false }
]

// Translation keys for the application
export interface Translations {
  // Navigation and UI
  navigation: {
    dashboard: string
    agentOrchestrator: string
    hospitalOps: string
    mumbaiMap: string
    analytics: string
    settings: string
  }
  
  // Dashboard
  dashboard: {
    title: string
    subtitle: string
    totalDemand: string
    peakDemand: string
    activeWards: string
    activeAgents: string
    systemStatus: string
    allSystemsOperational: string
    runPipeline: string
    refresh: string
    aiCommand: string
  }

  // Agent Orchestrator
  agents: {
    title: string
    subtitle: string
    systemOnline: string
    lastUpdated: string
    cpuUsage: string
    memory: string
    throughput: string
    tasksPerMinute: string
    workflowVisualization: string
    agentControlPanel: string
    realTimeAgentLogs: string
    dataIngestionAgent: string
    forecastAgent: string
    operationsAgent: string
    advisoryAgent: string
    safetyAgent: string
  }

  // Hospital Operations
  hospitalOps: {
    title: string
    subtitle: string
    liveOperations: string
    totalPatients: string
    critical: string
    needAttention: string
    staffAvailable: string
    bedUtilization: string
    systemWide: string
    avgWaitTime: string
    emergencyDept: string
    activeAlerts: string
    requireAction: string
    overview: string
    staffManagement: string
    resources: string
    schedules: string
  }

  // Mumbai Map
  map: {
    title: string
    subtitle: string
    realTimeMonitoring: string
    hospitalsTracked: string
    totalCapacity: string
    bedsSystemWide: string
    currentLoad: string
    utilization: string
    predictedSurge: string
    next24Hours: string
    criticalStatus: string
    hospitalsNeedAttention: string
    mapLayers: string
    hospitals: string
    surgePredictions: string
    bedCapacity: string
    aqiZones: string
    activeEvents: string
    wardBoundaries: string
  }

  // Common terms
  common: {
    loading: string
    error: string
    success: string
    warning: string
    info: string
    cancel: string
    save: string
    delete: string
    edit: string
    view: string
    close: string
    refresh: string
    search: string
    filter: string
    export: string
    import: string
    settings: string
    help: string
    about: string
    contact: string
    status: string
    active: string
    inactive: string
    available: string
    busy: string
    break: string
    offDuty: string
    normal: string
    critical: string
    high: string
    medium: string
    low: string
    today: string
    yesterday: string
    thisWeek: string
    thisMonth: string
    minute: string
    minutes: string
    hour: string
    hours: string
    day: string
    days: string
    week: string
    weeks: string
    month: string
    months: string
    year: string
    years: string
  }

  // Medical terms
  medical: {
    patient: string
    patients: string
    doctor: string
    doctors: string
    nurse: string
    nurses: string
    bed: string
    beds: string
    ward: string
    wards: string
    department: string
    departments: string
    emergency: string
    general: string
    pediatrics: string
    icu: string
    surgery: string
    cardiology: string
    oncology: string
    neurology: string
    orthopedics: string
    maternity: string
    pharmacy: string
    laboratory: string
    radiology: string
    pathology: string
    bloodBank: string
    dialysis: string
    physiotherapy: string
    psychiatry: string
    dermatology: string
    ophthalmology: string
    ent: string
    urology: string
    gastroenterology: string
    endocrinology: string
    rheumatology: string
    hematology: string
    pulmonology: string
    nephrology: string
    anesthesiology: string
  }

  // Alerts and notifications
  alerts: {
    capacityCritical: string
    staffShortage: string
    equipmentMaintenance: string
    inventoryLow: string
    aqiHigh: string
    weatherAlert: string
    eventScheduled: string
    systemError: string
    connectionLost: string
    connectionRestored: string
    dataUpdated: string
    reportGenerated: string
    scheduleOptimized: string
    forecastCompleted: string
    advisoryCreated: string
  }

  // Time and dates
  time: {
    now: string
    justNow: string
    minutesAgo: string
    hoursAgo: string
    daysAgo: string
    weeksAgo: string
    monthsAgo: string
    yearsAgo: string
    morning: string
    afternoon: string
    evening: string
    night: string
    today: string
    tomorrow: string
    yesterday: string
  }

  // Mumbai specific
  mumbai: {
    southMumbai: string
    centralMumbai: string
    northMumbai: string
    wardA: string
    wardB: string
    wardC: string
    colaba: string
    worli: string
    bandraBandra: string
    andheri: string
    ganeshChaturthi: string
    monsoon: string
    diwali: string
    holi: string
    navratri: string
    mumbaiLocal: string
    churchgate: string
    cst: string
    dadar: string
    bandra: string
    andheriStation: string
  }
}

// English translations (base)
const enTranslations: Translations = {
  navigation: {
    dashboard: 'Dashboard',
    agentOrchestrator: 'Agent Orchestrator',
    hospitalOps: 'Hospital Operations',
    mumbaiMap: 'Mumbai Map',
    analytics: 'Analytics',
    settings: 'Settings'
  },
  dashboard: {
    title: 'SurgeOps Mumbai Dashboard',
    subtitle: 'Real-time hospital surge orchestration powered by multi-agent AI',
    totalDemand: 'Total Predicted Demand',
    peakDemand: 'Peak Demand',
    activeWards: 'Active Wards',
    activeAgents: 'AI Agents',
    systemStatus: 'System Status',
    allSystemsOperational: 'All systems operational',
    runPipeline: 'Run Pipeline',
    refresh: 'Refresh',
    aiCommand: 'AI Command'
  },
  agents: {
    title: 'Multi-Agent Orchestrator',
    subtitle: 'Real-time monitoring and control of SurgeOps AI agents',
    systemOnline: 'System Online',
    lastUpdated: 'Last updated',
    cpuUsage: 'CPU Usage',
    memory: 'Memory',
    throughput: 'Throughput',
    tasksPerMinute: 'tasks/minute',
    workflowVisualization: 'Agent Workflow Visualization',
    agentControlPanel: 'Agent Control Panel',
    realTimeAgentLogs: 'Real-time Agent Logs',
    dataIngestionAgent: 'Data Ingestion Agent',
    forecastAgent: 'Forecast Agent',
    operationsAgent: 'Operations Agent',
    advisoryAgent: 'Advisory Agent',
    safetyAgent: 'Safety Agent'
  },
  hospitalOps: {
    title: 'Hospital Operations Center',
    subtitle: 'Real-time resource management, scheduling, and capacity monitoring',
    liveOperations: 'Live Operations',
    totalPatients: 'Total Patients',
    critical: 'Critical',
    needAttention: 'need attention',
    staffAvailable: 'Staff Available',
    bedUtilization: 'Bed Utilization',
    systemWide: 'system-wide',
    avgWaitTime: 'Avg Wait Time',
    emergencyDept: 'emergency dept',
    activeAlerts: 'Active Alerts',
    requireAction: 'require action',
    overview: 'Overview',
    staffManagement: 'Staff Management',
    resources: 'Resources',
    schedules: 'Schedules'
  },
  map: {
    title: 'Mumbai Hospital Network Map',
    subtitle: 'Interactive hospital network with real-time capacity and surge predictions',
    realTimeMonitoring: 'Real-time monitoring',
    hospitalsTracked: 'hospitals tracked',
    totalCapacity: 'Total Capacity',
    bedsSystemWide: 'beds system-wide',
    currentLoad: 'Current Load',
    utilization: 'utilization',
    predictedSurge: 'Predicted Surge',
    next24Hours: 'next 24 hours',
    criticalStatus: 'Critical Status',
    hospitalsNeedAttention: 'hospitals need attention',
    mapLayers: 'Map Layers',
    hospitals: 'Hospitals',
    surgePredictions: 'Surge Predictions',
    bedCapacity: 'Bed Capacity',
    aqiZones: 'AQI Zones',
    activeEvents: 'Active Events',
    wardBoundaries: 'Ward Boundaries'
  },
  common: {
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    warning: 'Warning',
    info: 'Information',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    view: 'View',
    close: 'Close',
    refresh: 'Refresh',
    search: 'Search',
    filter: 'Filter',
    export: 'Export',
    import: 'Import',
    settings: 'Settings',
    help: 'Help',
    about: 'About',
    contact: 'Contact',
    status: 'Status',
    active: 'Active',
    inactive: 'Inactive',
    available: 'Available',
    busy: 'Busy',
    break: 'Break',
    offDuty: 'Off Duty',
    normal: 'Normal',
    critical: 'Critical',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    today: 'Today',
    yesterday: 'Yesterday',
    thisWeek: 'This Week',
    thisMonth: 'This Month',
    minute: 'minute',
    minutes: 'minutes',
    hour: 'hour',
    hours: 'hours',
    day: 'day',
    days: 'days',
    week: 'week',
    weeks: 'weeks',
    month: 'month',
    months: 'months',
    year: 'year',
    years: 'years'
  },
  medical: {
    patient: 'Patient',
    patients: 'Patients',
    doctor: 'Doctor',
    doctors: 'Doctors',
    nurse: 'Nurse',
    nurses: 'Nurses',
    bed: 'Bed',
    beds: 'Beds',
    ward: 'Ward',
    wards: 'Wards',
    department: 'Department',
    departments: 'Departments',
    emergency: 'Emergency',
    general: 'General',
    pediatrics: 'Pediatrics',
    icu: 'ICU',
    surgery: 'Surgery',
    cardiology: 'Cardiology',
    oncology: 'Oncology',
    neurology: 'Neurology',
    orthopedics: 'Orthopedics',
    maternity: 'Maternity',
    pharmacy: 'Pharmacy',
    laboratory: 'Laboratory',
    radiology: 'Radiology',
    pathology: 'Pathology',
    bloodBank: 'Blood Bank',
    dialysis: 'Dialysis',
    physiotherapy: 'Physiotherapy',
    psychiatry: 'Psychiatry',
    dermatology: 'Dermatology',
    ophthalmology: 'Ophthalmology',
    ent: 'ENT',
    urology: 'Urology',
    gastroenterology: 'Gastroenterology',
    endocrinology: 'Endocrinology',
    rheumatology: 'Rheumatology',
    hematology: 'Hematology',
    pulmonology: 'Pulmonology',
    nephrology: 'Nephrology',
    anesthesiology: 'Anesthesiology'
  },
  alerts: {
    capacityCritical: 'Hospital capacity is critical',
    staffShortage: 'Staff shortage detected',
    equipmentMaintenance: 'Equipment maintenance required',
    inventoryLow: 'Inventory levels are low',
    aqiHigh: 'Air quality index is high',
    weatherAlert: 'Weather alert issued',
    eventScheduled: 'Event scheduled',
    systemError: 'System error occurred',
    connectionLost: 'Connection lost',
    connectionRestored: 'Connection restored',
    dataUpdated: 'Data updated',
    reportGenerated: 'Report generated',
    scheduleOptimized: 'Schedule optimized',
    forecastCompleted: 'Forecast completed',
    advisoryCreated: 'Advisory created'
  },
  time: {
    now: 'Now',
    justNow: 'Just now',
    minutesAgo: 'minutes ago',
    hoursAgo: 'hours ago',
    daysAgo: 'days ago',
    weeksAgo: 'weeks ago',
    monthsAgo: 'months ago',
    yearsAgo: 'years ago',
    morning: 'Morning',
    afternoon: 'Afternoon',
    evening: 'Evening',
    night: 'Night',
    today: 'Today',
    tomorrow: 'Tomorrow',
    yesterday: 'Yesterday'
  },
  mumbai: {
    southMumbai: 'South Mumbai',
    centralMumbai: 'Central Mumbai',
    northMumbai: 'North Mumbai',
    wardA: 'Ward-A',
    wardB: 'Ward-B',
    wardC: 'Ward-C',
    colaba: 'Colaba',
    worli: 'Worli',
    bandraBandra: 'Bandra Kurla',
    andheri: 'Andheri',
    ganeshChaturthi: 'Ganesh Chaturthi',
    monsoon: 'Monsoon',
    diwali: 'Diwali',
    holi: 'Holi',
    navratri: 'Navratri',
    mumbaiLocal: 'Mumbai Local',
    churchgate: 'Churchgate',
    cst: 'CST',
    dadar: 'Dadar',
    bandra: 'Bandra',
    andheriStation: 'Andheri Station'
  }
}

// Hindi translations
const hiTranslations: Translations = {
  navigation: {
    dashboard: 'डैशबोर्ड',
    agentOrchestrator: 'एजेंट ऑर्केस्ट्रेटर',
    hospitalOps: 'अस्पताल संचालन',
    mumbaiMap: 'मुंबई मानचित्र',
    analytics: 'विश्लेषण',
    settings: 'सेटिंग्स'
  },
  dashboard: {
    title: 'सर्जऑप्स मुंबई डैशबोर्ड',
    subtitle: 'मल्टी-एजेंट AI द्वारा संचालित रियल-टाइम अस्पताल सर्ज ऑर्केस्ट्रेशन',
    totalDemand: 'कुल पूर्वानुमानित मांग',
    peakDemand: 'शिखर मांग',
    activeWards: 'सक्रिय वार्ड',
    activeAgents: 'AI एजेंट्स',
    systemStatus: 'सिस्टम स्थिति',
    allSystemsOperational: 'सभी सिस्टम चालू हैं',
    runPipeline: 'पाइपलाइन चलाएं',
    refresh: 'ताज़ा करें',
    aiCommand: 'AI कमांड'
  },
  agents: {
    title: 'मल्टी-एजेंट ऑर्केस्ट्रेटर',
    subtitle: 'सर्जऑप्स AI एजेंट्स की रियल-टाइम निगरानी और नियंत्रण',
    systemOnline: 'सिस्टम ऑनलाइन',
    lastUpdated: 'अंतिम अपडेट',
    cpuUsage: 'CPU उपयोग',
    memory: 'मेमोरी',
    throughput: 'थ्रूपुट',
    tasksPerMinute: 'कार्य/मिनट',
    workflowVisualization: 'एजेंट वर्कफ़्लो विज़ुअलाइज़ेशन',
    agentControlPanel: 'एजेंट कंट्रोल पैनल',
    realTimeAgentLogs: 'रियल-टाइम एजेंट लॉग्स',
    dataIngestionAgent: 'डेटा इंजेशन एजेंट',
    forecastAgent: 'पूर्वानुमान एजेंट',
    operationsAgent: 'संचालन एजेंट',
    advisoryAgent: 'सलाहकार एजेंट',
    safetyAgent: 'सुरक्षा एजेंट'
  },
  hospitalOps: {
    title: 'अस्पताल संचालन केंद्र',
    subtitle: 'रियल-टाइम संसाधन प्रबंधन, शेड्यूलिंग और क्षमता निगरानी',
    liveOperations: 'लाइव ऑपरेशन्स',
    totalPatients: 'कुल मरीज़',
    critical: 'गंभीर',
    needAttention: 'ध्यान की आवश्यकता',
    staffAvailable: 'उपलब्ध स्टाफ',
    bedUtilization: 'बेड उपयोग',
    systemWide: 'सिस्टम-वाइड',
    avgWaitTime: 'औसत प्रतीक्षा समय',
    emergencyDept: 'आपातकालीन विभाग',
    activeAlerts: 'सक्रिय अलर्ट',
    requireAction: 'कार्रवाई की आवश्यकता',
    overview: 'ओवरव्यू',
    staffManagement: 'स्टाफ प्रबंधन',
    resources: 'संसाधन',
    schedules: 'कार्यक्रम'
  },
  map: {
    title: 'मुंबई अस्पताल नेटवर्क मानचित्र',
    subtitle: 'रियल-टाइम क्षमता और सर्ज पूर्वानुमान के साथ इंटरैक्टिव अस्पताल नेटवर्क',
    realTimeMonitoring: 'रियल-टाइम निगरानी',
    hospitalsTracked: 'अस्पताल ट्रैक किए गए',
    totalCapacity: 'कुल क्षमता',
    bedsSystemWide: 'सिस्टम-वाइड बेड',
    currentLoad: 'वर्तमान लोड',
    utilization: 'उपयोग',
    predictedSurge: 'पूर्वानुमानित सर्ज',
    next24Hours: 'अगले 24 घंटे',
    criticalStatus: 'गंभीर स्थिति',
    hospitalsNeedAttention: 'अस्पतालों को ध्यान की आवश्यकता',
    mapLayers: 'मानचित्र परतें',
    hospitals: 'अस्पताल',
    surgePredictions: 'सर्ज पूर्वानुमान',
    bedCapacity: 'बेड क्षमता',
    aqiZones: 'AQI क्षेत्र',
    activeEvents: 'सक्रिय घटनाएं',
    wardBoundaries: 'वार्ड सीमाएं'
  },
  common: {
    loading: 'लोड हो रहा है...',
    error: 'त्रुटि',
    success: 'सफलता',
    warning: 'चेतावनी',
    info: 'जानकारी',
    cancel: 'रद्द करें',
    save: 'सहेजें',
    delete: 'हटाएं',
    edit: 'संपादित करें',
    view: 'देखें',
    close: 'बंद करें',
    refresh: 'ताज़ा करें',
    search: 'खोजें',
    filter: 'फ़िल्टर',
    export: 'निर्यात',
    import: 'आयात',
    settings: 'सेटिंग्स',
    help: 'सहायता',
    about: 'के बारे में',
    contact: 'संपर्क',
    status: 'स्थिति',
    active: 'सक्रिय',
    inactive: 'निष्क्रिय',
    available: 'उपलब्ध',
    busy: 'व्यस्त',
    break: 'ब्रेक',
    offDuty: 'ड्यूटी से बाहर',
    normal: 'सामान्य',
    critical: 'गंभीर',
    high: 'उच्च',
    medium: 'मध्यम',
    low: 'कम',
    today: 'आज',
    yesterday: 'कल',
    thisWeek: 'इस सप्ताह',
    thisMonth: 'इस महीने',
    minute: 'मिनट',
    minutes: 'मिनट',
    hour: 'घंटा',
    hours: 'घंटे',
    day: 'दिन',
    days: 'दिन',
    week: 'सप्ताह',
    weeks: 'सप्ताह',
    month: 'महीना',
    months: 'महीने',
    year: 'वर्ष',
    years: 'वर्ष'
  },
  medical: {
    patient: 'मरीज़',
    patients: 'मरीज़',
    doctor: 'डॉक्टर',
    doctors: 'डॉक्टर',
    nurse: 'नर्स',
    nurses: 'नर्स',
    bed: 'बेड',
    beds: 'बेड',
    ward: 'वार्ड',
    wards: 'वार्ड',
    department: 'विभाग',
    departments: 'विभाग',
    emergency: 'आपातकाल',
    general: 'सामान्य',
    pediatrics: 'बाल चिकित्सा',
    icu: 'ICU',
    surgery: 'शल्य चिकित्सा',
    cardiology: 'हृदय रोग',
    oncology: 'कैंसर चिकित्सा',
    neurology: 'न्यूरोलॉजी',
    orthopedics: 'हड्डी रोग',
    maternity: 'प्रसूति',
    pharmacy: 'फार्मेसी',
    laboratory: 'प्रयोगशाला',
    radiology: 'रेडियोलॉजी',
    pathology: 'पैथोलॉजी',
    bloodBank: 'ब्लड बैंक',
    dialysis: 'डायलिसिस',
    physiotherapy: 'फिज़ियोथेरेपी',
    psychiatry: 'मानसिक रोग',
    dermatology: 'त्वचा रोग',
    ophthalmology: 'नेत्र रोग',
    ent: 'ENT',
    urology: 'यूरोलॉजी',
    gastroenterology: 'गैस्ट्रोएंटेरोलॉजी',
    endocrinology: 'एंडोक्रिनोलॉजी',
    rheumatology: 'रुमेटोलॉजी',
    hematology: 'हेमेटोलॉजी',
    pulmonology: 'पल्मोनोलॉजी',
    nephrology: 'नेफ्रोलॉजी',
    anesthesiology: 'एनेस्थीसियोलॉजी'
  },
  alerts: {
    capacityCritical: 'अस्पताल की क्षमता गंभीर है',
    staffShortage: 'स्टाफ की कमी का पता चला',
    equipmentMaintenance: 'उपकरण रखरखाव आवश्यक',
    inventoryLow: 'इन्वेंट्री का स्तर कम है',
    aqiHigh: 'वायु गुणवत्ता सूचकांक उच्च है',
    weatherAlert: 'मौसम चेतावनी जारी',
    eventScheduled: 'कार्यक्रम निर्धारित',
    systemError: 'सिस्टम त्रुटि हुई',
    connectionLost: 'कनेक्शन खो गया',
    connectionRestored: 'कनेक्शन बहाल',
    dataUpdated: 'डेटा अपडेट',
    reportGenerated: 'रिपोर्ट जेनरेट',
    scheduleOptimized: 'कार्यक्रम अनुकूलित',
    forecastCompleted: 'पूर्वानुमान पूर्ण',
    advisoryCreated: 'सलाह बनाई गई'
  },
  time: {
    now: 'अभी',
    justNow: 'अभी-अभी',
    minutesAgo: 'मिनट पहले',
    hoursAgo: 'घंटे पहले',
    daysAgo: 'दिन पहले',
    weeksAgo: 'सप्ताह पहले',
    monthsAgo: 'महीने पहले',
    yearsAgo: 'साल पहले',
    morning: 'सुबह',
    afternoon: 'दोपहर',
    evening: 'शाम',
    night: 'रात',
    today: 'आज',
    tomorrow: 'कल',
    yesterday: 'कल'
  },
  mumbai: {
    southMumbai: 'दक्षिण मुंबई',
    centralMumbai: 'मध्य मुंबई',
    northMumbai: 'उत्तर मुंबई',
    wardA: 'वार्ड-A',
    wardB: 'वार्ड-B',
    wardC: 'वार्ड-C',
    colaba: 'कोलाबा',
    worli: 'वर्ली',
    bandraBandra: 'बांद्रा कुर्ला',
    andheri: 'अंधेरी',
    ganeshChaturthi: 'गणेश चतुर्थी',
    monsoon: 'मानसून',
    diwali: 'दीवाली',
    holi: 'होली',
    navratri: 'नवरात्रि',
    mumbaiLocal: 'मुंबई लोकल',
    churchgate: 'चर्चगेट',
    cst: 'CST',
    dadar: 'दादर',
    bandra: 'बांद्रा',
    andheriStation: 'अंधेरी स्टेशन'
  }
}

// Marathi translations
const mrTranslations: Translations = {
  navigation: {
    dashboard: 'डॅशबोर्ड',
    agentOrchestrator: 'एजंट ऑर्केस्ट्रेटर',
    hospitalOps: 'रुग्णालय संचालन',
    mumbaiMap: 'मुंबई नकाशा',
    analytics: 'विश्लेषण',
    settings: 'सेटिंग्ज'
  },
  dashboard: {
    title: 'सर्जऑप्स मुंबई डॅशबोर्ड',
    subtitle: 'मल्टी-एजंट AI द्वारे चालवलेले रिअल-टाइम रुग्णालय सर्ज ऑर्केस्ट्रेशन',
    totalDemand: 'एकूण अंदाजित मागणी',
    peakDemand: 'शिखर मागणी',
    activeWards: 'सक्रिय वॉर्ड',
    activeAgents: 'AI एजंट्स',
    systemStatus: 'सिस्टम स्थिती',
    allSystemsOperational: 'सर्व सिस्टम चालू आहेत',
    runPipeline: 'पाइपलाइन चालवा',
    refresh: 'रिफ्रेश करा',
    aiCommand: 'AI कमांड'
  },
  agents: {
    title: 'मल्टी-एजंट ऑर्केस्ट्रेटर',
    subtitle: 'सर्जऑप्स AI एजंट्सचे रिअल-टाइम निरीक्षण आणि नियंत्रण',
    systemOnline: 'सिस्टम ऑनलाइन',
    lastUpdated: 'शेवटचे अपडेट',
    cpuUsage: 'CPU वापर',
    memory: 'मेमरी',
    throughput: 'थ्रूपुट',
    tasksPerMinute: 'कार्ये/मिनिट',
    workflowVisualization: 'एजंट वर्कफ्लो व्हिज्युअलायझेशन',
    agentControlPanel: 'एजंट कंट्रोल पॅनेल',
    realTimeAgentLogs: 'रिअल-टाइम एजंट लॉग्ज',
    dataIngestionAgent: 'डेटा इंजेस्शन एजंट',
    forecastAgent: 'अंदाज एजंट',
    operationsAgent: 'संचालन एजंट',
    advisoryAgent: 'सल्लागार एजंट',
    safetyAgent: 'सुरक्षा एजंट'
  },
  hospitalOps: {
    title: 'रुग्णालय संचालन केंद्र',
    subtitle: 'रिअल-टाइम संसाधन व्यवस्थापन, वेळापत्रक आणि क्षमता निरीक्षण',
    liveOperations: 'लाइव्ह ऑपरेशन्स',
    totalPatients: 'एकूण रुग्ण',
    critical: 'गंभीर',
    needAttention: 'लक्ष देण्याची गरज',
    staffAvailable: 'उपलब्ध कर्मचारी',
    bedUtilization: 'बेड वापर',
    systemWide: 'सिस्टम-वाइड',
    avgWaitTime: 'सरासरी प्रतीक्षा वेळ',
    emergencyDept: 'आपत्कालीन विभाग',
    activeAlerts: 'सक्रिय अलर्ट',
    requireAction: 'कारवाईची आवश्यकता',
    overview: 'विहंगावलोकन',
    staffManagement: 'कर्मचारी व्यवस्थापन',
    resources: 'संसाधने',
    schedules: 'वेळापत्रके'
  },
  map: {
    title: 'मुंबई रुग्णालय नेटवर्क नकाशा',
    subtitle: 'रिअल-टाइम क्षमता आणि सर्ज अंदाजांसह परस्परसंवादी रुग्णालय नेटवर्क',
    realTimeMonitoring: 'रिअल-टाइम निरीक्षण',
    hospitalsTracked: 'रुग्णालयांचा मागोवा',
    totalCapacity: 'एकूण क्षमता',
    bedsSystemWide: 'सिस्टम-वाइड बेड',
    currentLoad: 'सध्याचा लोड',
    utilization: 'वापर',
    predictedSurge: 'अंदाजित सर्ज',
    next24Hours: 'पुढील 24 तास',
    criticalStatus: 'गंभीर स्थिती',
    hospitalsNeedAttention: 'रुग्णालयांना लक्ष देण्याची गरज',
    mapLayers: 'नकाशा स्तर',
    hospitals: 'रुग्णालये',
    surgePredictions: 'सर्ज अंदाज',
    bedCapacity: 'बेड क्षमता',
    aqiZones: 'AQI क्षेत्रे',
    activeEvents: 'सक्रिय घटना',
    wardBoundaries: 'वॉर्ड सीमा'
  },
  common: {
    loading: 'लोड होत आहे...',
    error: 'त्रुटी',
    success: 'यश',
    warning: 'चेतावणी',
    info: 'माहिती',
    cancel: 'रद्द करा',
    save: 'जतन करा',
    delete: 'हटवा',
    edit: 'संपादित करा',
    view: 'पहा',
    close: 'बंद करा',
    refresh: 'रिफ्रेश करा',
    search: 'शोधा',
    filter: 'फिल्टर',
    export: 'निर्यात',
    import: 'आयात',
    settings: 'सेटिंग्ज',
    help: 'मदत',
    about: 'विषयी',
    contact: 'संपर्क',
    status: 'स्थिती',
    active: 'सक्रिय',
    inactive: 'निष्क्रिय',
    available: 'उपलब्ध',
    busy: 'व्यस्त',
    break: 'विश्रांती',
    offDuty: 'ड्युटी बाहेर',
    normal: 'सामान्य',
    critical: 'गंभीर',
    high: 'उच्च',
    medium: 'मध्यम',
    low: 'कमी',
    today: 'आज',
    yesterday: 'काल',
    thisWeek: 'या आठवड्यात',
    thisMonth: 'या महिन्यात',
    minute: 'मिनिट',
    minutes: 'मिनिटे',
    hour: 'तास',
    hours: 'तास',
    day: 'दिवस',
    days: 'दिवस',
    week: 'आठवडा',
    weeks: 'आठवडे',
    month: 'महिना',
    months: 'महिने',
    year: 'वर्ष',
    years: 'वर्षे'
  },
  medical: {
    patient: 'रुग्ण',
    patients: 'रुग्ण',
    doctor: 'डॉक्टर',
    doctors: 'डॉक्टर',
    nurse: 'परिचारिका',
    nurses: 'परिचारिका',
    bed: 'बेड',
    beds: 'बेड्स',
    ward: 'वॉर्ड',
    wards: 'वॉर्ड्स',
    department: 'विभाग',
    departments: 'विभाग',
    emergency: 'आपत्कालीन',
    general: 'सामान्य',
    pediatrics: 'बालरोग',
    icu: 'ICU',
    surgery: 'शस्त्रक्रिया',
    cardiology: 'हृदयरोग',
    oncology: 'कर्करोग',
    neurology: 'न्यूरोलॉजी',
    orthopedics: 'हाडांचे रोग',
    maternity: 'प्रसूती',
    pharmacy: 'फार्मसी',
    laboratory: 'प्रयोगशाळा',
    radiology: 'रेडिओलॉजी',
    pathology: 'पॅथॉलॉजी',
    bloodBank: 'रक्तपेढी',
    dialysis: 'डायलिसिस',
    physiotherapy: 'फिजिओथेरपी',
    psychiatry: 'मानसिक आरोग्य',
    dermatology: 'त्वचारोग',
    ophthalmology: 'नेत्ररोग',
    ent: 'ENT',
    urology: 'यूरोलॉजी',
    gastroenterology: 'गॅस्ट्रोएन्टेरोलॉजी',
    endocrinology: 'अंतःस्राव',
    rheumatology: 'संधिवात',
    hematology: 'रक्तशास्त्र',
    pulmonology: 'फुफ्फुसशास्त्र',
    nephrology: 'मूत्रपिंडशास्त्र',
    anesthesiology: 'भूल चिकित्सा'
  },
  alerts: {
    capacityCritical: 'रुग्णालयाची क्षमता गंभीर आहे',
    staffShortage: 'कर्मचार्‍यांची कमतरता आढळली',
    equipmentMaintenance: 'उपकरण देखभाल आवश्यक',
    inventoryLow: 'इन्व्हेंटरी पातळी कमी आहे',
    aqiHigh: 'हवेच्या गुणवत्तेचे सूचकांक उच्च आहे',
    weatherAlert: 'हवामान चेतावणी जारी',
    eventScheduled: 'कार्यक्रम नियोजित',
    systemError: 'सिस्टम त्रुटी झाली',
    connectionLost: 'कनेक्शन गमावले',
    connectionRestored: 'कनेक्शन पुनर्संचयित',
    dataUpdated: 'डेटा अपडेट',
    reportGenerated: 'अहवाल तयार',
    scheduleOptimized: 'वेळापत्रक अनुकूलित',
    forecastCompleted: 'अंदाज पूर्ण',
    advisoryCreated: 'सल्ला तयार'
  },
  time: {
    now: 'आता',
    justNow: 'आत्ताच',
    minutesAgo: 'मिनिटांपूर्वी',
    hoursAgo: 'तासांपूर्वी',
    daysAgo: 'दिवसांपूर्वी',
    weeksAgo: 'आठवड्यांपूर्वी',
    monthsAgo: 'महिन्यांपूर्वी',
    yearsAgo: 'वर्षांपूर्वी',
    morning: 'सकाळ',
    afternoon: 'दुपार',
    evening: 'संध्याकाळ',
    night: 'रात्र',
    today: 'आज',
    tomorrow: 'उद्या',
    yesterday: 'काल'
  },
  mumbai: {
    southMumbai: 'दक्षिण मुंबई',
    centralMumbai: 'मध्य मुंबई',
    northMumbai: 'उत्तर मुंबई',
    wardA: 'वॉर्ड-A',
    wardB: 'वॉर्ड-B',
    wardC: 'वॉर्ड-C',
    colaba: 'कोलाबा',
    worli: 'वर्ली',
    bandraBandra: 'बांद्रा कुर्ला',
    andheri: 'अंधेरी',
    ganeshChaturthi: 'गणेश चतुर्थी',
    monsoon: 'मान्सून',
    diwali: 'दिवाळी',
    holi: 'होळी',
    navratri: 'नवरात्री',
    mumbaiLocal: 'मुंबई लोकल',
    churchgate: 'चर्चगेट',
    cst: 'छत्रपती शिवाजी महाराज टर्मिनस',
    dadar: 'दादर',
    bandra: 'बांद्रा',
    andheriStation: 'अंधेरी स्टेशन'
  }
}

// Translation mapping
const translations: Record<string, Translations> = {
  en: enTranslations,
  hi: hiTranslations,
  mr: mrTranslations
}

// I18n Context
interface I18nContextType {
  language: Language
  translations: Translations
  setLanguage: (language: Language) => void
  t: (key: string, params?: Record<string, any>) => string
}

export const I18nContext = createContext<I18nContextType>({
  language: languages[0],
  translations: enTranslations,
  setLanguage: () => {},
  t: (key) => key
})

// Translation function with nested key support
export const translate = (translations: Translations, key: string, params?: Record<string, any>): string => {
  const keys = key.split('.')
  let value: any = translations
  
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k]
    } else {
      return key // Return key if translation not found
    }
  }
  
  if (typeof value !== 'string') {
    return key
  }
  
  // Replace parameters if provided
  if (params) {
    return Object.keys(params).reduce((str, param) => {
      return str.replace(new RegExp(`{{${param}}}`, 'g'), params[param])
    }, value)
  }
  
  return value
}

// Hook for using translations
export const useI18n = () => {
  return useContext(I18nContext)
}

// Get translations by language code
export const getTranslations = (languageCode: string): Translations => {
  return translations[languageCode] || enTranslations
}

// Get language by code
export const getLanguage = (languageCode: string): Language => {
  return languages.find(lang => lang.code === languageCode) || languages[0]
}

// Format relative time with i18n
export const formatRelativeTime = (date: Date, translations: Translations): string => {
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
  
  if (diffInSeconds < 60) {
    return translations.time.justNow
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60)
    return `${minutes} ${translations.time.minutesAgo}`
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600)
    return `${hours} ${translations.time.hoursAgo}`
  } else if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400)
    return `${days} ${translations.time.daysAgo}`
  } else if (diffInSeconds < 2419200) {
    const weeks = Math.floor(diffInSeconds / 604800)
    return `${weeks} ${translations.time.weeksAgo}`
  } else if (diffInSeconds < 29030400) {
    const months = Math.floor(diffInSeconds / 2419200)
    return `${months} ${translations.time.monthsAgo}`
  } else {
    const years = Math.floor(diffInSeconds / 29030400)
    return `${years} ${translations.time.yearsAgo}`
  }
}