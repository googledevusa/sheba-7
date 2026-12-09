import { NextResponse } from 'next/server';

const AVIATIONSTACK_KEY = '4003e836a743711fc92acf4dec5b3a76';

// Worldwide commercial airports (expandable via live Aviationstack /v1/airports search)
const WORLD_AIRPORTS = [
  // Bangladesh
  { code: 'DAC', cityBn: 'ঢাকা', cityEn: 'Dhaka', countryBn: 'ঢাকা, বাংলাদেশ', countryEn: 'Dhaka, Bangladesh', airportBn: 'হযরত শাহজালাল আন্তর্জাতিক বিমানবন্দর', airportEn: 'Hazrat Shahjalal International Airport' },
  { code: 'CXB', cityBn: 'কক্সবাজার', cityEn: "Cox's Bazar", countryBn: 'কক্সবাজার, বাংলাদেশ', countryEn: "Cox's Bazar, Bangladesh", airportBn: 'কক্সবাজার বিমানবন্দর', airportEn: "Cox's Bazar Airport" },
  { code: 'CGP', cityBn: 'চট্টগ্রাম', cityEn: 'Chattogram', countryBn: 'চট্টগ্রাম, বাংলাদেশ', countryEn: 'Chattogram, Bangladesh', airportBn: 'শাহ আমানত আন্তর্জাতিক বিমানবন্দর', airportEn: 'Shah Amanat International Airport' },
  { code: 'ZYL', cityBn: 'সিলেট', cityEn: 'Sylhet', countryBn: 'সিলেট, বাংলাদেশ', countryEn: 'Sylhet, Bangladesh', airportBn: 'ওসমানী আন্তর্জাতিক বিমানবন্দর', airportEn: 'Osmani International Airport' },
  { code: 'JSR', cityBn: 'যশোর', cityEn: 'Jashore', countryBn: 'যশোর, বাংলাদেশ', countryEn: 'Jashore, Bangladesh', airportBn: 'যশোর বিমানবন্দর', airportEn: 'Jashore Airport' },
  { code: 'RJH', cityBn: 'রাজশাহী', cityEn: 'Rajshahi', countryBn: 'রাজশাহী, বাংলাদেশ', countryEn: 'Rajshahi, Bangladesh', airportBn: 'শাহ মখদুম বিমানবন্দর', airportEn: 'Shah Makhdum Airport' },
  { code: 'SPD', cityBn: 'সৈয়দপুর', cityEn: 'Saidpur', countryBn: 'নীলফামারী, বাংলাদেশ', countryEn: 'Nilphamari, Bangladesh', airportBn: 'সৈয়দপুর বিমানবন্দর', airportEn: 'Saidpur Airport' },
  { code: 'BZL', cityBn: 'বরিশাল', cityEn: 'Barishal', countryBn: 'বরিশাল, বাংলাদেশ', countryEn: 'Barishal, Bangladesh', airportBn: 'বরিশাল বিমানবন্দর', airportEn: 'Barishal Airport' },

  // Saudi Arabia
  { code: 'JED', cityBn: 'জেদ্দা', cityEn: 'Jeddah', countryBn: 'জেদ্দা, সৌদি আরব', countryEn: 'Jeddah, Saudi Arabia', airportBn: 'কিং আব্দুলআজিজ আন্তর্জাতিক বিমানবন্দর', airportEn: 'King Abdulaziz International Airport' },
  { code: 'MED', cityBn: 'মদিনা', cityEn: 'Madinah', countryBn: 'মদিনা, সৌদি আরব', countryEn: 'Madinah, Saudi Arabia', airportBn: 'প্রিন্স মোহাম্মদ বিন আব্দুলআজিজ বিমানবন্দর', airportEn: 'Prince Mohammad Bin Abdulaziz Airport' },
  { code: 'RUH', cityBn: 'রিয়াদ', cityEn: 'Riyadh', countryBn: 'রিয়াদ, সৌদি আরব', countryEn: 'Riyadh, Saudi Arabia', airportBn: 'কিং খালিদ আন্তর্জাতিক বিমানবন্দর', airportEn: 'King Khalid International Airport' },
  { code: 'DMM', cityBn: 'দাম্মাম', cityEn: 'Dammam', countryBn: 'দাম্মাম, সৌদি আরব', countryEn: 'Dammam, Saudi Arabia', airportBn: 'কিং ফাহাদ আন্তর্জাতিক বিমানবন্দর', airportEn: 'King Fahad International Airport' },
  { code: 'TIF', cityBn: 'তায়েফ', cityEn: 'Taif', countryBn: 'তায়েফ, সৌদি আরব', countryEn: 'Taif, Saudi Arabia', airportBn: 'তায়েফ আঞ্চলিক বিমানবন্দর', airportEn: 'Taif Regional Airport' },
  { code: 'AHB', cityBn: 'আভা', cityEn: 'Abha', countryBn: 'আভা, সৌদি আরব', countryEn: 'Abha, Saudi Arabia', airportBn: 'আভা আন্তর্জাতিক বিমানবন্দর', airportEn: 'Abha International Airport' },

  // Middle East
  { code: 'DXB', cityBn: 'দুবাই', cityEn: 'Dubai', countryBn: 'দুবাই, সংযুক্ত আরব আমিরাত', countryEn: 'Dubai, United Arab Emirates', airportBn: 'দুবাই আন্তর্জাতিক বিমানবন্দর', airportEn: 'Dubai International Airport' },
  { code: 'DWC', cityBn: 'আল মাকতুম (দুবাই)', cityEn: 'Dubai Al Maktoum', countryBn: 'দুবাই, সংযুক্ত আরব আমিরাত', countryEn: 'Dubai, United Arab Emirates', airportBn: 'আল মাকতুম আন্তর্জাতিক বিমানবন্দর', airportEn: 'Al Maktoum International Airport' },
  { code: 'AUH', cityBn: 'আবুধাবি', cityEn: 'Abu Dhabi', countryBn: 'আবুধাবি, সংযুক্ত আরব আমিরাত', countryEn: 'Abu Dhabi, United Arab Emirates', airportBn: 'জায়েদ আন্তর্জাতিক বিমানবন্দর', airportEn: 'Zayed International Airport' },
  { code: 'SHJ', cityBn: 'শারজাহ', cityEn: 'Sharjah', countryBn: 'শারজাহ, সংযুক্ত আরব আমিরাত', countryEn: 'Sharjah, United Arab Emirates', airportBn: 'শারজাহ আন্তর্জাতিক বিমানবন্দর', airportEn: 'Sharjah International Airport' },
  { code: 'DOH', cityBn: 'দোহা', cityEn: 'Doha', countryBn: 'দোহা, কাতার', countryEn: 'Doha, Qatar', airportBn: 'হামাদ আন্তর্জাতিক বিমানবন্দর', airportEn: 'Hamad International Airport' },
  { code: 'KWI', cityBn: 'কুয়েত সিটি', cityEn: 'Kuwait City', countryBn: 'কুয়েত সিটি, কুয়েত', countryEn: 'Kuwait City, Kuwait', airportBn: 'কুয়েত আন্তর্জাতিক বিমানবন্দর', airportEn: 'Kuwait International Airport' },
  { code: 'MCT', cityBn: 'মাস্কাট', cityEn: 'Muscat', countryBn: 'মাস্কাট, ওমান', countryEn: 'Muscat, Oman', airportBn: 'মাস্কাট আন্তর্জাতিক বিমানবন্দর', airportEn: 'Muscat International Airport' },
  { code: 'BAH', cityBn: 'মানামা', cityEn: 'Manama', countryBn: 'মানামা, বাহরাইন', countryEn: 'Manama, Bahrain', airportBn: 'বাহরাইন আন্তর্জাতিক বিমানবন্দর', airportEn: 'Bahrain International Airport' },
  { code: 'AMM', cityBn: 'আম্মান', cityEn: 'Amman', countryBn: 'আম্মান, জর্ডান', countryEn: 'Amman, Jordan', airportBn: 'কুইন আলিয়া আন্তর্জাতিক বিমানবন্দর', airportEn: 'Queen Alia International Airport' },

  // South & Southeast Asia
  { code: 'DEL', cityBn: 'দিল্লি', cityEn: 'Delhi', countryBn: 'নতুন দিল্লি, ভারত', countryEn: 'New Delhi, India', airportBn: 'ইন্দিরা গান্ধী আন্তর্জাতিক বিমানবন্দর', airportEn: 'Indira Gandhi International Airport' },
  { code: 'BOM', cityBn: 'মুম্বাই', cityEn: 'Mumbai', countryBn: 'মুম্বাই, ভারত', countryEn: 'Mumbai, India', airportBn: 'ছত্রপতি শিবাজি মহারাজ আন্তর্জাতিক বিমানবন্দর', airportEn: 'Chhatrapati Shivaji Maharaj International Airport' },
  { code: 'CCU', cityBn: 'কলকাতা', cityEn: 'Kolkata', countryBn: 'কলকাতা, ভারত', countryEn: 'Kolkata, India', airportBn: 'নেতাজি সুভাষ চন্দ্র বসু আন্তর্জাতিক বিমানবন্দর', airportEn: 'Netaji Subhas Chandra Bose International Airport' },
  { code: 'BLR', cityBn: 'বেঙ্গালুরু', cityEn: 'Bengaluru', countryBn: 'বেঙ্গালুরু, ভারত', countryEn: 'Bengaluru, India', airportBn: 'কেম্পেগৌড়া আন্তর্জাতিক বিমানবন্দর', airportEn: 'Kempegowda International Airport' },
  { code: 'MAA', cityBn: 'চেন্নাই', cityEn: 'Chennai', countryBn: 'চেন্নাই, ভারত', countryEn: 'Chennai, India', airportBn: 'চেন্নাই আন্তর্জাতিক বিমানবন্দর', airportEn: 'Chennai International Airport' },
  { code: 'HYD', cityBn: 'হায়দ্রাবাদ', cityEn: 'Hyderabad', countryBn: 'হায়দ্রাবাদ, ভারত', countryEn: 'Hyderabad, India', airportBn: 'রাজীব গান্ধী আন্তর্জাতিক বিমানবন্দর', airportEn: 'Rajiv Gandhi International Airport' },
  { code: 'KTM', cityBn: 'কাঠমান্ডু', cityEn: 'Kathmandu', countryBn: 'কাঠমান্ডু, নেপাল', countryEn: 'Kathmandu, Nepal', airportBn: 'ত্রিভুবন আন্তর্জাতিক বিমানবন্দর', airportEn: 'Tribhuvan International Airport' },
  { code: 'CMB', cityBn: 'কলম্বো', cityEn: 'Colombo', countryBn: 'কলম্বো, শ্রীলঙ্কা', countryEn: 'Colombo, Sri Lanka', airportBn: 'বন্দরনায়েকে আন্তর্জাতিক বিমানবন্দর', airportEn: 'Bandaranaike International Airport' },
  { code: 'MLE', cityBn: 'মালে', cityEn: 'Male', countryBn: 'মালে, মালদ্বীপ', countryEn: 'Male, Maldives', airportBn: 'ভেলানা আন্তর্জাতিক বিমানবন্দর', airportEn: 'Velana International Airport' },
  { code: 'KUL', cityBn: 'কুয়ালালামপুর', cityEn: 'Kuala Lumpur', countryBn: 'কুয়ালালামপুর, মালয়েশিয়া', countryEn: 'Kuala Lumpur, Malaysia', airportBn: 'কুয়ালালামপুর আন্তর্জাতিক বিমানবন্দর', airportEn: 'Kuala Lumpur International Airport' },
  { code: 'SIN', cityBn: 'সিঙ্গাপুর', cityEn: 'Singapore', countryBn: 'সিঙ্গাপুর', countryEn: 'Singapore', airportBn: 'চাঙ্গি বিমানবন্দর', airportEn: 'Singapore Changi Airport' },
  { code: 'BKK', cityBn: 'ব্যাংকক', cityEn: 'Bangkok', countryBn: 'ব্যাংকক, থাইল্যান্ড', countryEn: 'Bangkok, Thailand', airportBn: 'সুবর্ণভূমি বিমানবন্দর', airportEn: 'Suvarnabhumi Airport' },
  { code: 'DMK', cityBn: 'ডন মুয়াং (ব্যাংকক)', cityEn: 'Bangkok Don Mueang', countryBn: 'ব্যাংকক, থাইল্যান্ড', countryEn: 'Bangkok, Thailand', airportBn: 'ডন মুয়াং আন্তর্জাতিক বিমানবন্দর', airportEn: 'Don Mueang International Airport' },
  { code: 'CGK', cityBn: 'জাকার্তা', cityEn: 'Jakarta', countryBn: 'জাকার্তা, ইন্দোনেশিয়া', countryEn: 'Jakarta, Indonesia', airportBn: 'সুকার্নো-হাত্তা আন্তর্জাতিক বিমানবন্দর', airportEn: 'Soekarno-Hatta International Airport' },
  { code: 'MNL', cityBn: 'ম্যানিলা', cityEn: 'Manila', countryBn: 'ম্যানিলা, ফিলিপাইন', countryEn: 'Manila, Philippines', airportBn: 'নিনয় অ্যাকুইনো আন্তর্জাতিক বিমানবন্দর', airportEn: 'Ninoy Aquino International Airport' },
  { code: 'SGN', cityBn: 'হো চি মিন সিটি', cityEn: 'Ho Chi Minh City', countryBn: 'হো চি মিন সিটি, ভিয়েতনাম', countryEn: 'Ho Chi Minh City, Vietnam', airportBn: 'তান সন নাত আন্তর্জাতিক বিমানবন্দর', airportEn: 'Tan Son Nhat International Airport' },
  { code: 'HAN', cityBn: 'হ্যানয়', cityEn: 'Hanoi', countryBn: 'হ্যানয়, ভিয়েতনাম', countryEn: 'Hanoi, Vietnam', airportBn: 'নয় বাই আন্তর্জাতিক বিমানবন্দর', airportEn: 'Noi Bai International Airport' },

  // East Asia & Oceania
  { code: 'HKG', cityBn: 'হংকং', cityEn: 'Hong Kong', countryBn: 'হংকং', countryEn: 'Hong Kong', airportBn: 'হংকং আন্তর্জাতিক বিমানবন্দর', airportEn: 'Hong Kong International Airport' },
  { code: 'CAN', cityBn: 'গুয়াংজু', cityEn: 'Guangzhou', countryBn: 'গুয়াংজু, চীন', countryEn: 'Guangzhou, China', airportBn: 'গুয়াংজু বাইয়ুন আন্তর্জাতিক বিমানবন্দর', airportEn: 'Guangzhou Baiyun International Airport' },
  { code: 'PVG', cityBn: 'সাংহাই', cityEn: 'Shanghai', countryBn: 'সাংহাই, চীন', countryEn: 'Shanghai, China', airportBn: 'সাংহাই পুডং আন্তর্জাতিক বিমানবন্দর', airportEn: 'Shanghai Pudong International Airport' },
  { code: 'PEK', cityBn: 'বেইজিং', cityEn: 'Beijing', countryBn: 'বেইজিং, চীন', countryEn: 'Beijing, China', airportBn: 'বেইজিং ক্যাপিটাল আন্তর্জাতিক বিমানবন্দর', airportEn: 'Beijing Capital International Airport' },
  { code: 'ICN', cityBn: 'সিউল', cityEn: 'Seoul', countryBn: 'সিউল, দক্ষিণ কোরিয়া', countryEn: 'Seoul, South Korea', airportBn: 'ইনচন আন্তর্জাতিক বিমানবন্দর', airportEn: 'Incheon International Airport' },
  { code: 'NRT', cityBn: 'টোকিও নারিতা', cityEn: 'Tokyo Narita', countryBn: 'টোকিও, জাপান', countryEn: 'Tokyo, Japan', airportBn: 'নারিতা আন্তর্জাতিক বিমানবন্দর', airportEn: 'Narita International Airport' },
  { code: 'HND', cityBn: 'টোকিও হানেদা', cityEn: 'Tokyo Haneda', countryBn: 'টোকিও, জাপান', countryEn: 'Tokyo, Japan', airportBn: 'টোকিও হানেদা বিমানবন্দর', airportEn: 'Tokyo Haneda International Airport' },
  { code: 'SYD', cityBn: 'সিডনি', cityEn: 'Sydney', countryBn: 'সিডনি, অস্ট্রেলিয়া', countryEn: 'Sydney, Australia', airportBn: 'সিডনি কিংসফোর্ড স্মিথ বিমানবন্দর', airportEn: 'Sydney Kingsford Smith Airport' },
  { code: 'MEL', cityBn: 'মেলবোর্ন', cityEn: 'Melbourne', countryBn: 'মেলবোর্ন, অস্ট্রেলিয়া', countryEn: 'Melbourne, Australia', airportBn: 'মেলবোর্ন বিমানবন্দর', airportEn: 'Melbourne Airport' },

  // Europe
  { code: 'IST', cityBn: 'ইস্তাম্বুল', cityEn: 'Istanbul', countryBn: 'ইস্তাম্বুল, তুরস্ক', countryEn: 'Istanbul, Turkey', airportBn: 'ইস্তাম্বুল বিমানবন্দর', airportEn: 'Istanbul Airport' },
  { code: 'LHR', cityBn: 'লন্ডন হিথ্রো', cityEn: 'London Heathrow', countryBn: 'লন্ডন, যুক্তরাজ্য', countryEn: 'London, United Kingdom', airportBn: 'লন্ডন হিথ্রো বিমানবন্দর', airportEn: 'London Heathrow Airport' },
  { code: 'LGW', cityBn: 'লন্ডন গ্যাটউইক', cityEn: 'London Gatwick', countryBn: 'লন্ডন, যুক্তরাজ্য', countryEn: 'London, United Kingdom', airportBn: 'লন্ডন গ্যাটউইক বিমানবন্দর', airportEn: 'London Gatwick Airport' },
  { code: 'MAN', cityBn: 'ম্যানচেস্টার', cityEn: 'Manchester', countryBn: 'ম্যানচেস্টার, যুক্তরাজ্য', countryEn: 'Manchester, United Kingdom', airportBn: 'ম্যানচেস্টার বিমানবন্দর', airportEn: 'Manchester Airport' },
  { code: 'CDG', cityBn: 'প্যারিস', cityEn: 'Paris', countryBn: 'প্যারিস, ফ্রান্স', countryEn: 'Paris, France', airportBn: 'চার্লস দ্য গল বিমানবন্দর', airportEn: 'Charles de Gaulle Airport' },
  { code: 'FRA', cityBn: 'ফ্রাঙ্কফুর্ট', cityEn: 'Frankfurt', countryBn: 'ফ্রাঙ্কফুর্ট, জার্মানি', countryEn: 'Frankfurt, Germany', airportBn: 'ফ্রাঙ্কফুর্ট বিমানবন্দর', airportEn: 'Frankfurt Airport' },
  { code: 'MUC', cityBn: 'মিউনিখ', cityEn: 'Munich', countryBn: 'মিউনিখ, জার্মানি', countryEn: 'Munich, Germany', airportBn: 'মিউনিখ বিমানবন্দর', airportEn: 'Munich Airport' },
  { code: 'AMS', cityBn: 'আমস্টারডাম', cityEn: 'Amsterdam', countryBn: 'আমস্টারডাম, নেদারল্যান্ডস', countryEn: 'Amsterdam, Netherlands', airportBn: 'আমস্টারডাম শিফোল বিমানবন্দর', airportEn: 'Amsterdam Schiphol Airport' },
  { code: 'FCO', cityBn: 'রোম', cityEn: 'Rome', countryBn: 'রোম, ইতালি', countryEn: 'Rome, Italy', airportBn: 'লিওনার্দো দা ভিঞ্চি ফিউমিসিনো বিমানবন্দর', airportEn: 'Leonardo da Vinci–Fiumicino Airport' },
  { code: 'MAD', cityBn: 'মাদ্রিদ', cityEn: 'Madrid', countryBn: 'মাদ্রিদ, স্পেন', countryEn: 'Madrid, Spain', airportBn: 'মাদ্রিদ বারাজাস বিমানবন্দর', airportEn: 'Adolfo Suárez Madrid–Barajas Airport' },
  { code: 'ZRH', cityBn: 'জুরিখ', cityEn: 'Zurich', countryBn: 'জুরিখ, সুইজারল্যান্ড', countryEn: 'Zurich, Switzerland', airportBn: 'জুরিখ বিমানবন্দর', airportEn: 'Zurich Airport' },
  { code: 'VIE', cityBn: 'ভিয়েনা', cityEn: 'Vienna', countryBn: 'ভিয়েনা, অস্ট্রিয়া', countryEn: 'Vienna, Austria', airportBn: 'ভিয়েনা আন্তর্জাতিক বিমানবন্দর', airportEn: 'Vienna International Airport' },

  // North America
  { code: 'JFK', cityBn: 'নিউ ইয়র্ক (JFK)', cityEn: 'New York JFK', countryBn: 'নিউ ইয়র্ক, যুক্তরাষ্ট্র', countryEn: 'New York, United States', airportBn: 'জন এফ কেনেডি আন্তর্জাতিক বিমানবন্দর', airportEn: 'John F. Kennedy International Airport' },
  { code: 'EWR', cityBn: 'নিউয়ার্ক', cityEn: 'Newark', countryBn: 'নিউ জার্সি, যুক্তরাষ্ট্র', countryEn: 'New Jersey, United States', airportBn: 'নিউয়ার্ক লিবার্টি আন্তর্জাতিক বিমানবন্দর', airportEn: 'Newark Liberty International Airport' },
  { code: 'LAX', cityBn: 'লস অ্যাঞ্জেলেস', cityEn: 'Los Angeles', countryBn: 'ক্যালিফোর্নিয়া, যুক্তরাষ্ট্র', countryEn: 'California, United States', airportBn: 'লস অ্যাঞ্জেলেস আন্তর্জাতিক বিমানবন্দর', airportEn: 'Los Angeles International Airport' },
  { code: 'SFO', cityBn: 'সান ফ্রান্সিসকো', cityEn: 'San Francisco', countryBn: 'ক্যালিফোর্নিয়া, যুক্তরাষ্ট্র', countryEn: 'California, United States', airportBn: 'সান ফ্রান্সিসকো আন্তর্জাতিক বিমানবন্দর', airportEn: 'San Francisco International Airport' },
  { code: 'ORD', cityBn: 'শিকাগো', cityEn: 'Chicago', countryBn: 'ইলিনয়, যুক্তরাষ্ট্র', countryEn: 'Illinois, United States', airportBn: "ও'হেয়ার আন্তর্জাতিক বিমানবন্দর", airportEn: "O'Hare International Airport" },
  { code: 'IAH', cityBn: 'হিউস্টন', cityEn: 'Houston', countryBn: 'টেক্সাস, যুক্তরাষ্ট্র', countryEn: 'Texas, United States', airportBn: 'জর্জ বুশ ইন্টারকন্টিনেন্টাল বিমানবন্দর', airportEn: 'George Bush Intercontinental Airport' },
  { code: 'DFW', cityBn: 'ডালাস', cityEn: 'Dallas', countryBn: 'টেক্সাস, যুক্তরাষ্ট্র', countryEn: 'Texas, United States', airportBn: 'ডালাস ফোর্ট ওয়ার্থ আন্তর্জাতিক বিমানবন্দর', airportEn: 'Dallas Fort Worth International Airport' },
  { code: 'IAD', cityBn: 'ওয়াশিংটন ডিসি', cityEn: 'Washington Dulles', countryBn: 'ভার্জিনিয়া, যুক্তরাষ্ট্র', countryEn: 'Virginia, United States', airportBn: 'ওয়াশিংটন ডাল্লেস আন্তর্জাতিক বিমানবন্দর', airportEn: 'Washington Dulles International Airport' },
  { code: 'YYZ', cityBn: 'টরন্টো', cityEn: 'Toronto', countryBn: 'টরন্টো, কানাডা', countryEn: 'Toronto, Canada', airportBn: 'টরন্টো পিয়ারসন আন্তর্জাতিক বিমানবন্দর', airportEn: 'Toronto Pearson International Airport' },
  { code: 'YVR', cityBn: 'ভ্যাঙ্কুভার', cityEn: 'Vancouver', countryBn: 'ভ্যাঙ্কুভার, কানাডা', countryEn: 'Vancouver, Canada', airportBn: 'ভ্যাঙ্কুভার আন্তর্জাতিক বিমানবন্দর', airportEn: 'Vancouver International Airport' },
];

function formatAirportItem(ap) {
  const shortEn = ap.airportEn.length > 36 ? `${ap.airportEn.slice(0, 35)}...` : ap.airportEn;
  const shortBn = ap.airportBn.length > 34 ? `${ap.airportBn.slice(0, 33)}...` : ap.airportBn;
  return {
    ...ap,
    subEn: `${ap.code}, ${shortEn}`,
    subBn: `${ap.code}, ${shortBn}`,
  };
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim().toLowerCase();

  const localMatches = WORLD_AIRPORTS.filter((ap) => {
    if (!q) return true;
    return (
      ap.code.toLowerCase().includes(q) ||
      ap.cityEn.toLowerCase().includes(q) ||
      ap.cityBn.toLowerCase().includes(q) ||
      ap.airportEn.toLowerCase().includes(q) ||
      ap.airportBn.toLowerCase().includes(q) ||
      ap.countryEn.toLowerCase().includes(q) ||
      ap.countryBn.toLowerCase().includes(q)
    );
  }).map(formatAirportItem);

  // When searching a specific query, also query Aviationstack /v1/airports for global IATA coverage
  if (q && q.length >= 2) {
    try {
      const apiRes = await fetch(
        `https://api.apilayer.net/aviationstack/v1/airports?access_key=${AVIATIONSTACK_KEY}&search=${encodeURIComponent(
          q
        )}&limit=25`,
        { cache: 'no-store' }
      );
      if (apiRes.ok) {
        const apiData = await apiRes.json();
        const remoteList = Array.isArray(apiData?.data) ? apiData.data : [];
        const seen = new Set(localMatches.map((item) => item.code));

        for (const item of remoteList) {
          const code = (item?.iata_code || '').trim().toUpperCase();
          const name = (item?.airport_name || '').trim();
          if (!code || code.length !== 3 || !name || seen.has(code)) continue;
          seen.add(code);

          const city = (item?.city_iata_code || item?.country_name || code).trim();
          const country = (item?.country_name || '').trim();
          localMatches.push(
            formatAirportItem({
              code,
              cityEn: city,
              cityBn: city,
              countryEn: country ? `${city}, ${country}` : code,
              countryBn: country ? `${city}, ${country}` : code,
              airportEn: name,
              airportBn: name,
            })
          );
        }
      }
    } catch {
      // Fall back cleanly to localMatches if external airport lookup times out
    }
  }

  return NextResponse.json({ airports: localMatches.slice(0, 40) });
}