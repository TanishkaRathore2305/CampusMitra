export interface Message {
  id: string
  text: string
  sender: 'user' | 'bot'
  timestamp: Date
}

const CAMPUS_DATA = {
  courses: [
    'B.Tech in Computer Science Engineering',
    'B.Tech in Civil Engineering',
    'B.Tech in Mechanical Engineering',
    'B.Tech in ICT',
    'B.Tech in Artificial Intelligence',
    'B.Tech in Electrical Engineering',
    'MBA - Master of Business Administration',
    'B.Sc in Physics',
    'B.Sc in Chemistry',
  ],
  fees: {
    btech: '8,00,000 per year',
    mba: '12,00,000 per year',
    bsc: '2,00,000 per year',
    hostel: '1,50,000 per year',
    misc: '50,000 per year',
  },
  placement: {
    average_package: '8.5 LPA',
    highest_package: '28 LPA',
    placement_rate: '95%',
    top_companies: 'Google, Microsoft, Amazon, TCS, Infosys',
  },
  hostel: {
    capacity: '500 students',
    facilities: 'WiFi, Mess, Sports, Study rooms',
    cost: '1,50,000 per year',
    amenities: 'AC rooms, Hot water, Laundry, Medical facility',
  },
  admission: {
    eligibility: '10+2 passed with 60% marks',
    entrance_exam: 'JEE Main / State CET',
    application_process: 'Online application on official website',
    documents: 'Marksheets, ID proof, Address proof',
  },
}

const KEYWORDS = {
  courses: ['course', 'program', 'engineering', 'mba', 'degree', 'subject', 'major'],
  fees: ['fee', 'cost', 'price', 'tuition', 'expense', 'charge', 'pay', 'money'],
  placement: ['placement', 'job', 'salary', 'package', 'company', 'recruit', 'offer'],
  hostel: ['hostel', 'accommodation', 'room', 'stay', 'dorm', 'boarding', 'facility'],
  admission: ['admission', 'admit', 'apply', 'registration', 'enroll', 'join', 'eligible'],
}

function getTopicFromMessage(message: string): string {
  const lowerMessage = message.toLowerCase()

  for (const [topic, keywords] of Object.entries(KEYWORDS)) {
    if (keywords.some(keyword => lowerMessage.includes(keyword))) {
      return topic
    }
  }

  return 'general'
}

function getResponseForTopic(topic: string): string {
  switch (topic) {
    case 'courses':
      return `We offer the following programs:\n${CAMPUS_DATA.courses.join('\n')}\n\nWould you like more information about any specific course?`

    case 'fees':
      return `Here are our fee structures:\n\nB.Tech: ${CAMPUS_DATA.fees.btech}\nMBA: ${CAMPUS_DATA.fees.mba}\nB.Sc: ${CAMPUS_DATA.fees.bsc}\nHostel: ${CAMPUS_DATA.fees.hostel}\nMiscellaneous: ${CAMPUS_DATA.fees.misc}\n\nWould you like details about payment plans?`

    case 'placement':
      return `Our Placement Statistics:\n\nAverage Package: ${CAMPUS_DATA.placement.average_package}\nHighest Package: ${CAMPUS_DATA.placement.highest_package}\nPlacement Rate: ${CAMPUS_DATA.placement.placement_rate}\nTop Recruiters: ${CAMPUS_DATA.placement.top_companies}\n\nWould you like to know about specific companies?`

    case 'hostel':
      return `Hostel Information:\n\nCapacity: ${CAMPUS_DATA.hostel.capacity}\nCost: ${CAMPUS_DATA.hostel.cost}\nFacilities: ${CAMPUS_DATA.hostel.facilities}\nAmenities: ${CAMPUS_DATA.hostel.amenities}\n\nWould you like to book or get more details?`

    case 'admission':
      return `Admission Details:\n\nEligibility: ${CAMPUS_DATA.admission.eligibility}\nEntrance Exam: ${CAMPUS_DATA.admission.entrance_exam}\nApplication: ${CAMPUS_DATA.admission.application_process}\nRequired Documents: ${CAMPUS_DATA.admission.documents}\n\nDo you have any other questions about admission?`

    default:
      return `Hello! I'm CampusMitra, your campus information assistant. I can help you with:\n\n• Courses and Programs\n• Fee Structure\n• Placements & Salary\n• Hostel & Accommodation\n• Admission Requirements\n\nWhat would you like to know?`
  }
}

export function generateBotResponse(userMessage: string): string {
  if (!userMessage.trim()) {
    return "Please ask me something about the campus!"
  }

  const topic = getTopicFromMessage(userMessage)
  return getResponseForTopic(topic)
}
