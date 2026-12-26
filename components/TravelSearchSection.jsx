'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { useLanguage } from '@/lib/LanguageContext';

const SEAT_CATEGORIES = [
  { value: 'Economy', labelEn: 'Economy', labelBn: 'ইকোনমি', multiplier: 1 },
  { value: 'Premium Economy', labelEn: 'Premium Economy', labelBn: 'প্রিমিয়াম ইকোনমি', multiplier: 1.35 },
  { value: 'Business', labelEn: 'Business', labelBn: 'বিজনেস', multiplier: 1.85 },
  { value: 'First Class', labelEn: 'First Class', labelBn: 'ফার্স্ট ক্লাস', multiplier: 2.6 },
];

const SEAT_MULTIPLIER_MAP = SEAT_CATEGORIES.reduce((acc, item) => {
  acc[item.value] = item.multiplier;
  return acc;
}, {});

const DEPARTURE_SLOTS = [
  { id: '00-06', label: '00-06', minH: 0, maxH: 6, icon: '🌅' },
  { id: '06-12', label: '06-12', minH: 6, maxH: 12, icon: '☀️' },
  { id: '12-18', label: '12-18', minH: 12, maxH: 18, icon: '🌤️' },
  { id: '18-00', label: '18-00', minH: 18, maxH: 24, icon: '🌙' },
];

const LAYOVER_SLOTS = [
  { id: '0h-5h', label: '0h-5h', minH: 0, maxH: 5 },
  { id: '5h-10h', label: '5h-10h', minH: 5, maxH: 10 },
  { id: '10h-15h', label: '10h-15h', minH: 10, maxH: 15 },
  { id: '15h+', label: '15h+', minH: 15, maxH: 999 },
];

const INITIAL_AIRPORTS = [
  // Bangladesh
  { code: 'DAC', cityBn: 'ঢাকা', cityEn: 'Dhaka', countryBn: 'ঢাকা, বাংলাদেশ', countryEn: 'Dhaka, Bangladesh', airportBn: 'হযরত শাহজালাল আন্তর্জাতিক বিমানবন্দর', airportEn: 'Hazrat Shahjalal International Airport', subBn: 'DAC, হযরত শাহজালাল আন্তর্জাতিক বি...', subEn: 'DAC, Hazrat Shahjalal International Ai...' },
  { code: 'CXB', cityBn: 'কক্সবাজার', cityEn: "Cox's Bazar", countryBn: 'কক্সবাজার, বাংলাদেশ', countryEn: "Cox's Bazar, Bangladesh", airportBn: 'কক্সবাজার বিমানবন্দর', airportEn: "Cox's Bazar Airport", subBn: 'CXB, কক্সবাজার বিমানবন্দর', subEn: "CXB, Cox's Bazar Airport" },
  { code: 'CGP', cityBn: 'চট্টগ্রাম', cityEn: 'Chattogram', countryBn: 'চট্টগ্রাম, বাংলাদেশ', countryEn: 'Chattogram, Bangladesh', airportBn: 'শাহ আমানত আন্তর্জাতিক বিমানবন্দর', airportEn: 'Shah Amanat International Airport', subBn: 'CGP, শাহ আমানত আন্তর্জাতিক বিমানবন্দর', subEn: 'CGP, Shah Amanat International Airport' },
  { code: 'ZYL', cityBn: 'সিলেট', cityEn: 'Sylhet', countryBn: 'সিলেট, বাংলাদেশ', countryEn: 'Sylhet, Bangladesh', airportBn: 'ওসমানী আন্তর্জাতিক বিমানবন্দর', airportEn: 'Osmani International Airport', subBn: 'ZYL, ওসমানী আন্তর্জাতিক বিমানবন্দর', subEn: 'ZYL, Osmani International Airport' },
  { code: 'JSR', cityBn: 'যশোর', cityEn: 'Jashore', countryBn: 'যশোর, বাংলাদেশ', countryEn: 'Jashore, Bangladesh', airportBn: 'যশোর বিমানবন্দর', airportEn: 'Jashore Airport', subBn: 'JSR, যশোর বিমানবন্দর', subEn: 'JSR, Jashore Airport' },
  { code: 'RJH', cityBn: 'রাজশাহী', cityEn: 'Rajshahi', countryBn: 'রাজশাহী, বাংলাদেশ', countryEn: 'Rajshahi, Bangladesh', airportBn: 'শাহ মখদুম বিমানবন্দর', airportEn: 'Shah Makhdum Airport', subBn: 'RJH, শাহ মখদুম বিমানবন্দর', subEn: 'RJH, Shah Makhdum Airport' },
  { code: 'SPD', cityBn: 'সৈয়দপুর', cityEn: 'Saidpur', countryBn: 'নীলফামারী, বাংলাদেশ', countryEn: 'Nilphamari, Bangladesh', airportBn: 'সৈয়দপুর বিমানবন্দর', airportEn: 'Saidpur Airport', subBn: 'SPD, সৈয়দপুর বিমানবন্দর', subEn: 'SPD, Saidpur Airport' },
  { code: 'BZL', cityBn: 'বরিশাল', cityEn: 'Barishal', countryBn: 'বরিশাল, বাংলাদেশ', countryEn: 'Barishal, Bangladesh', airportBn: 'বরিশাল বিমানবন্দর', airportEn: 'Barishal Airport', subBn: 'BZL, বরিশাল বিমানবন্দর', subEn: 'BZL, Barishal Airport' },

  // Saudi Arabia
  { code: 'JED', cityBn: 'জেদ্দা', cityEn: 'Jeddah', countryBn: 'জেদ্দা, সৌদি আরব', countryEn: 'Jeddah, Saudi Arabia', airportBn: 'কিং আব্দুলআজিজ আন্তর্জাতিক বিমানবন্দর', airportEn: 'King Abdulaziz International Airport', subBn: 'JED, কিং আব্দুলআজিজ আন্তর্জাতিক বি...', subEn: 'JED, King Abdulaziz International Ai...' },
  { code: 'MED', cityBn: 'মদিনা', cityEn: 'Madinah', countryBn: 'মদিনা, সৌদি আরব', countryEn: 'Madinah, Saudi Arabia', airportBn: 'প্রিন্স মোহাম্মদ বিন আব্দুলআজিজ বিমানবন্দর', airportEn: 'Prince Mohammad Bin Abdulaziz Airport', subBn: 'MED, প্রিন্স মোহাম্মদ বিন আব্দুলআজিজ', subEn: 'MED, Prince Mohammad Bin Abdulaziz' },
  { code: 'RUH', cityBn: 'রিয়াদ', cityEn: 'Riyadh', countryBn: 'রিয়াদ, সৌদি আরব', countryEn: 'Riyadh, Saudi Arabia', airportBn: 'কিং খালিদ আন্তর্জাতিক বিমানবন্দর', airportEn: 'King Khalid International Airport', subBn: 'RUH, কিং খালিদ আন্তর্জাতিক বিমানবন্দর', subEn: 'RUH, King Khalid International Airport' },
  { code: 'DMM', cityBn: 'দাম্মাম', cityEn: 'Dammam', countryBn: 'দাম্মাম, সৌদি আরব', countryEn: 'Dammam, Saudi Arabia', airportBn: 'কিং ফাহাদ আন্তর্জাতিক বিমানবন্দর', airportEn: 'King Fahad International Airport', subBn: 'DMM, কিং ফাহাদ আন্তর্জাতিক বিমানবন্দর', subEn: 'DMM, King Fahad International Airport' },
  { code: 'TIF', cityBn: 'তায়েফ', cityEn: 'Taif', countryBn: 'তায়েফ, সৌদি আরব', countryEn: 'Taif, Saudi Arabia', airportBn: 'তায়েফ আঞ্চলিক বিমানবন্দর', airportEn: 'Taif Regional Airport', subBn: 'TIF, তায়েফ আঞ্চলিক বিমানবন্দর', subEn: 'TIF, Taif Regional Airport' },
  { code: 'AHB', cityBn: 'আভা', cityEn: 'Abha', countryBn: 'আভা, সৌদি আরব', countryEn: 'Abha, Saudi Arabia', airportBn: 'আভা আন্তর্জাতিক বিমানবন্দর', airportEn: 'Abha International Airport', subBn: 'AHB, আভা আন্তর্জাতিক বিমানবন্দর', subEn: 'AHB, Abha International Airport' },

  // Middle East
  { code: 'DXB', cityBn: 'দুবাই', cityEn: 'Dubai', countryBn: 'দুবাই, সংযুক্ত আরব আমিরাত', countryEn: 'Dubai, United Arab Emirates', airportBn: 'দুবাই আন্তর্জাতিক বিমানবন্দর', airportEn: 'Dubai International Airport', subBn: 'DXB, দুবাই আন্তর্জাতিক বিমানবন্দর', subEn: 'DXB, Dubai International Airport' },
  { code: 'DWC', cityBn: 'আল মাকতুম (দুবাই)', cityEn: 'Dubai Al Maktoum', countryBn: 'দুবাই, সংযুক্ত আরব আমিরাত', countryEn: 'Dubai, United Arab Emirates', airportBn: 'আল মাকতুম আন্তর্জাতিক বিমানবন্দর', airportEn: 'Al Maktoum International Airport', subBn: 'DWC, আল মাকতুম আন্তর্জাতিক বিমানবন্দর', subEn: 'DWC, Al Maktoum International Airport' },
  { code: 'AUH', cityBn: 'আবুধাবি', cityEn: 'Abu Dhabi', countryBn: 'আবুধাবি, সংযুক্ত আরব আমিরাত', countryEn: 'Abu Dhabi, United Arab Emirates', airportBn: 'জায়েদ আন্তর্জাতিক বিমানবন্দর', airportEn: 'Zayed International Airport', subBn: 'AUH, জায়েদ আন্তর্জাতিক বিমানবন্দর', subEn: 'AUH, Zayed International Airport' },
  { code: 'SHJ', cityBn: 'শারজাহ', cityEn: 'Sharjah', countryBn: 'শারজাহ, সংযুক্ত আরব আমিরাত', countryEn: 'Sharjah, United Arab Emirates', airportBn: 'শারজাহ আন্তর্জাতিক বিমানবন্দর', airportEn: 'Sharjah International Airport', subBn: 'SHJ, শারজাহ আন্তর্জাতিক বিমানবন্দর', subEn: 'SHJ, Sharjah International Airport' },
  { code: 'DOH', cityBn: 'দোহা', cityEn: 'Doha', countryBn: 'দোহা, কাতার', countryEn: 'Doha, Qatar', airportBn: 'হামাদ আন্তর্জাতিক বিমানবন্দর', airportEn: 'Hamad International Airport', subBn: 'DOH, হামাদ আন্তর্জাতিক বিমানবন্দর', subEn: 'DOH, Hamad International Airport' },
  { code: 'KWI', cityBn: 'কুয়েত সিটি', cityEn: 'Kuwait City', countryBn: 'কুয়েত সিটি, কুয়েত', countryEn: 'Kuwait City, Kuwait', airportBn: 'কুয়েত আন্তর্জাতিক বিমানবন্দর', airportEn: 'Kuwait International Airport', subBn: 'KWI, কুয়েত আন্তর্জাতিক বিমানবন্দর', subEn: 'KWI, Kuwait International Airport' },
  { code: 'MCT', cityBn: 'মাস্কাট', cityEn: 'Muscat', countryBn: 'মাস্কাট, ওমান', countryEn: 'Muscat, Oman', airportBn: 'মাস্কাট আন্তর্জাতিক বিমানবন্দর', airportEn: 'Muscat International Airport', subBn: 'MCT, মাস্কাট আন্তর্জাতিক বিমানবন্দর', subEn: 'MCT, Muscat International Airport' },
  { code: 'BAH', cityBn: 'মানামা', cityEn: 'Manama', countryBn: 'মানামা, বাহরাইন', countryEn: 'Manama, Bahrain', airportBn: 'বাহরাইন আন্তর্জাতিক বিমানবন্দর', airportEn: 'Bahrain International Airport', subBn: 'BAH, বাহরাইন আন্তর্জাতিক বিমানবন্দর', subEn: 'BAH, Bahrain International Airport' },
  { code: 'AMM', cityBn: 'আম্মান', cityEn: 'Amman', countryBn: 'আম্মান, জর্ডান', countryEn: 'Amman, Jordan', airportBn: 'কুইন আলিয়া আন্তর্জাতিক বিমানবন্দর', airportEn: 'Queen Alia International Airport', subBn: 'AMM, কুইন আলিয়া আন্তর্জাতিক বিমানবন্দর', subEn: 'AMM, Queen Alia International Airport' },

  // South & Southeast Asia
  { code: 'DEL', cityBn: 'দিল্লি', cityEn: 'Delhi', countryBn: 'নতুন দিল্লি, ভারত', countryEn: 'New Delhi, India', airportBn: 'ইন্দিরা গান্ধী আন্তর্জাতিক বিমানবন্দর', airportEn: 'Indira Gandhi International Airport', subBn: 'DEL, ইন্দিরা গান্ধী আন্তর্জাতিক বি...', subEn: 'DEL, Indira Gandhi International Ai...' },
  { code: 'BOM', cityBn: 'মুম্বাই', cityEn: 'Mumbai', countryBn: 'মুম্বাই, ভারত', countryEn: 'Mumbai, India', airportBn: 'ছত্রপতি শিবাজি মহারাজ আন্তর্জাতিক বিমানবন্দর', airportEn: 'Chhatrapati Shivaji Maharaj International Airport', subBn: 'BOM, ছত্রপতি শিবাজি মহারাজ বি...', subEn: 'BOM, Chhatrapati Shivaji Maharaj Ai...' },
  { code: 'CCU', cityBn: 'কলকাতা', cityEn: 'Kolkata', countryBn: 'কলকাতা, ভারত', countryEn: 'Kolkata, India', airportBn: 'নেতাজি সুভাষ চন্দ্র বসু আন্তর্জাতিক বিমানবন্দর', airportEn: 'Netaji Subhas Chandra Bose International Airport', subBn: 'CCU, নেতাজি সুভাষ চন্দ্র বসু বি...', subEn: 'CCU, Netaji Subhas Chandra Bose Ai...' },
  { code: 'BLR', cityBn: 'বেঙ্গালুরু', cityEn: 'Bengaluru', countryBn: 'বেঙ্গালুরু, ভারত', countryEn: 'Bengaluru, India', airportBn: 'কেম্পেগৌড়া আন্তর্জাতিক বিমানবন্দর', airportEn: 'Kempegowda International Airport', subBn: 'BLR, কেম্পেগৌড়া আন্তর্জাতিক বি...', subEn: 'BLR, Kempegowda International Ai...' },
  { code: 'MAA', cityBn: 'চেন্নাই', cityEn: 'Chennai', countryBn: 'চেন্নাই, ভারত', countryEn: 'Chennai, India', airportBn: 'চেন্নাই আন্তর্জাতিক বিমানবন্দর', airportEn: 'Chennai International Airport', subBn: 'MAA, চেন্নাই আন্তর্জাতিক বিমানবন্দর', subEn: 'MAA, Chennai International Airport' },
  { code: 'HYD', cityBn: 'হায়দ্রাবাদ', cityEn: 'Hyderabad', countryBn: 'হায়দ্রাবাদ, ভারত', countryEn: 'Hyderabad, India', airportBn: 'রাজীব গান্ধী আন্তর্জাতিক বিমানবন্দর', airportEn: 'Rajiv Gandhi International Airport', subBn: 'HYD, রাজীব গান্ধী আন্তর্জাতিক বি...', subEn: 'HYD, Rajiv Gandhi International Ai...' },
  { code: 'KTM', cityBn: 'কাঠমান্ডু', cityEn: 'Kathmandu', countryBn: 'কাঠমান্ডু, নেপাল', countryEn: 'Kathmandu, Nepal', airportBn: 'ত্রিভুবন আন্তর্জাতিক বিমানবন্দর', airportEn: 'Tribhuvan International Airport', subBn: 'KTM, ত্রিভুবন আন্তর্জাতিক বিমানবন্দর', subEn: 'KTM, Tribhuvan International Airport' },
  { code: 'CMB', cityBn: 'কলম্বো', cityEn: 'Colombo', countryBn: 'কলম্বো, শ্রীলঙ্কা', countryEn: 'Colombo, Sri Lanka', airportBn: 'বন্দরনায়েকে আন্তর্জাতিক বিমানবন্দর', airportEn: 'Bandaranaike International Airport', subBn: 'CMB, বন্দরনায়েকে আন্তর্জাতিক বি...', subEn: 'CMB, Bandaranaike International Ai...' },
  { code: 'MLE', cityBn: 'মালে', cityEn: 'Male', countryBn: 'মালে, মালদ্বীপ', countryEn: 'Male, Maldives', airportBn: 'ভেলানা আন্তর্জাতিক বিমানবন্দর', airportEn: 'Velana International Airport', subBn: 'MLE, ভেলানা আন্তর্জাতিক বিমানবন্দর', subEn: 'MLE, Velana International Airport' },
  { code: 'KUL', cityBn: 'কুয়ালালামপুর', cityEn: 'Kuala Lumpur', countryBn: 'কুয়ালালামপুর, মালয়েশিয়া', countryEn: 'Kuala Lumpur, Malaysia', airportBn: 'কুয়ালালামপুর আন্তর্জাতিক বিমানবন্দর', airportEn: 'Kuala Lumpur International Airport', subBn: 'KUL, কুয়ালালামপুর আন্তর্জাতিক বি...', subEn: 'KUL, Kuala Lumpur International Ai...' },
  { code: 'SIN', cityBn: 'সিঙ্গাপুর', cityEn: 'Singapore', countryBn: 'সিঙ্গাপুর', countryEn: 'Singapore', airportBn: 'চাঙ্গি বিমানবন্দর', airportEn: 'Singapore Changi Airport', subBn: 'SIN, চাঙ্গি বিমানবন্দর', subEn: 'SIN, Singapore Changi Airport' },
  { code: 'BKK', cityBn: 'ব্যাংকক', cityEn: 'Bangkok', countryBn: 'ব্যাংকক, থাইল্যান্ড', countryEn: 'Bangkok, Thailand', airportBn: 'সুবর্ণভূমি বিমানবন্দর', airportEn: 'Suvarnabhumi Airport', subBn: 'BKK, সুবর্ণভূমি বিমানবন্দর', subEn: 'BKK, Suvarnabhumi Airport' },
  { code: 'DMK', cityBn: 'ডন মুয়াং (ব্যাংকক)', cityEn: 'Bangkok Don Mueang', countryBn: 'ব্যাংকক, থাইল্যান্ড', countryEn: 'Bangkok, Thailand', airportBn: 'ডন মুয়াং আন্তর্জাতিক বিমানবন্দর', airportEn: 'Don Mueang International Airport', subBn: 'DMK, ডন মুয়াং আন্তর্জাতিক বিমানবন্দর', subEn: 'DMK, Don Mueang International Airport' },
  { code: 'CGK', cityBn: 'জাকার্তা', cityEn: 'Jakarta', countryBn: 'জাকার্তা, ইন্দোনেশিয়া', countryEn: 'Jakarta, Indonesia', airportBn: 'সুকার্নো-হাত্তা আন্তর্জাতিক বিমানবন্দর', airportEn: 'Soekarno-Hatta International Airport', subBn: 'CGK, সুকার্নো-হাত্তা আন্তর্জাতিক বি...', subEn: 'CGK, Soekarno-Hatta International...' },
  { code: 'MNL', cityBn: 'ম্যানিলা', cityEn: 'Manila', countryBn: 'ম্যানিলা, ফিলিপাইন', countryEn: 'Manila, Philippines', airportBn: 'নিনয় অ্যাকুইনো আন্তর্জাতিক বিমানবন্দর', airportEn: 'Ninoy Aquino International Airport', subBn: 'MNL, নিনয় অ্যাকুইনো আন্তর্জাতিক বি...', subEn: 'MNL, Ninoy Aquino International Ai...' },
  { code: 'SGN', cityBn: 'হো চি মিন সিটি', cityEn: 'Ho Chi Minh City', countryBn: 'হো চি মিন সিটি, ভিয়েতনাম', countryEn: 'Ho Chi Minh City, Vietnam', airportBn: 'তান সন নাত আন্তর্জাতিক বিমানবন্দর', airportEn: 'Tan Son Nhat International Airport', subBn: 'SGN, তান সন নাত আন্তর্জাতিক বি...', subEn: 'SGN, Tan Son Nhat International Ai...' },
  { code: 'HAN', cityBn: 'হ্যানয়', cityEn: 'Hanoi', countryBn: 'হ্যানয়, ভিয়েতনাম', countryEn: 'Hanoi, Vietnam', airportBn: 'নয় বাই আন্তর্জাতিক বিমানবন্দর', airportEn: 'Noi Bai International Airport', subBn: 'HAN, নয় বাই আন্তর্জাতিক বিমানবন্দর', subEn: 'HAN, Noi Bai International Airport' },

  // East Asia & Oceania
  { code: 'HKG', cityBn: 'হংকং', cityEn: 'Hong Kong', countryBn: 'হংকং', countryEn: 'Hong Kong', airportBn: 'হংকং আন্তর্জাতিক বিমানবন্দর', airportEn: 'Hong Kong International Airport', subBn: 'HKG, হংকং আন্তর্জাতিক বিমানবন্দর', subEn: 'HKG, Hong Kong International Airport' },
  { code: 'CAN', cityBn: 'গুয়াংজু', cityEn: 'Guangzhou', countryBn: 'গুয়াংজু, চীন', countryEn: 'Guangzhou, China', airportBn: 'গুয়াংজু বাইয়ুন আন্তর্জাতিক বিমানবন্দর', airportEn: 'Guangzhou Baiyun International Airport', subBn: 'CAN, গুয়াংজু বাইয়ুন আন্তর্জাতিক বি...', subEn: 'CAN, Guangzhou Baiyun Internationa...' },
  { code: 'PVG', cityBn: 'সাংহাই', cityEn: 'Shanghai', countryBn: 'সাংহাই, চীন', countryEn: 'Shanghai, China', airportBn: 'সাংহাই পুডং আন্তর্জাতিক বিমানবন্দর', airportEn: 'Shanghai Pudong International Airport', subBn: 'PVG, সাংহাই পুডং আন্তর্জাতিক বি...', subEn: 'PVG, Shanghai Pudong International...' },
  { code: 'PEK', cityBn: 'বেইজিং', cityEn: 'Beijing', countryBn: 'বেইজিং, চীন', countryEn: 'Beijing, China', airportBn: 'বেইজিং ক্যাপিটাল আন্তর্জাতিক বিমানবন্দর', airportEn: 'Beijing Capital International Airport', subBn: 'PEK, বেইজিং ক্যাপিটাল আন্তর্জাতিক বি...', subEn: 'PEK, Beijing Capital International...' },
  { code: 'ICN', cityBn: 'সিউল', cityEn: 'Seoul', countryBn: 'সিউল, দক্ষিণ কোরিয়া', countryEn: 'Seoul, South Korea', airportBn: 'ইনচন আন্তর্জাতিক বিমানবন্দর', airportEn: 'Incheon International Airport', subBn: 'ICN, ইনচন আন্তর্জাতিক বিমানবন্দর', subEn: 'ICN, Incheon International Airport' },
  { code: 'NRT', cityBn: 'টোকিও নারিতা', cityEn: 'Tokyo Narita', countryBn: 'টোকিও, জাপান', countryEn: 'Tokyo, Japan', airportBn: 'নারিতা আন্তর্জাতিক বিমানবন্দর', airportEn: 'Narita International Airport', subBn: 'NRT, নারিতা আন্তর্জাতিক বিমানবন্দর', subEn: 'NRT, Narita International Airport' },
  { code: 'HND', cityBn: 'টোকিও হানেদা', cityEn: 'Tokyo Haneda', countryBn: 'টোকিও, জাপান', countryEn: 'Tokyo, Japan', airportBn: 'টোকিও হানেদা বিমানবন্দর', airportEn: 'Tokyo Haneda International Airport', subBn: 'HND, টোকিও হানেদা বিমানবন্দর', subEn: 'HND, Tokyo Haneda International Airport' },
  { code: 'SYD', cityBn: 'সিডনি', cityEn: 'Sydney', countryBn: 'সিডনি, অস্ট্রেলিয়া', countryEn: 'Sydney, Australia', airportBn: 'সিডনি কিংসফোর্ড স্মিথ বিমানবন্দর', airportEn: 'Sydney Kingsford Smith Airport', subBn: 'SYD, সিডনি কিংসফোর্ড স্মিথ বি...', subEn: 'SYD, Sydney Kingsford Smith Airpor...' },
  { code: 'MEL', cityBn: 'মেলবোর্ন', cityEn: 'Melbourne', countryBn: 'মেলবোর্ন, অস্ট্রেলিয়া', countryEn: 'Melbourne, Australia', airportBn: 'মেলবোর্ন বিমানবন্দর', airportEn: 'Melbourne Airport', subBn: 'MEL, মেলবোর্ন বিমানবন্দর', subEn: 'MEL, Melbourne Airport' },

  // Europe
  { code: 'IST', cityBn: 'ইস্তাম্বুল', cityEn: 'Istanbul', countryBn: 'ইস্তাম্বুল, তুরস্ক', countryEn: 'Istanbul, Turkey', airportBn: 'ইস্তাম্বুল বিমানবন্দর', airportEn: 'Istanbul Airport', subBn: 'IST, ইস্তাম্বুল বিমানবন্দর', subEn: 'IST, Istanbul Airport' },
  { code: 'LHR', cityBn: 'লন্ডন হিথ্রো', cityEn: 'London Heathrow', countryBn: 'লন্ডন, যুক্তরাজ্য', countryEn: 'London, United Kingdom', airportBn: 'লন্ডন হিথ্রো বিমানবন্দর', airportEn: 'London Heathrow Airport', subBn: 'LHR, লন্ডন হিথ্রো বিমানবন্দর', subEn: 'LHR, London Heathrow Airport' },
  { code: 'LGW', cityBn: 'লন্ডন গ্যাটউইক', cityEn: 'London Gatwick', countryBn: 'লন্ডন, যুক্তরাজ্য', countryEn: 'London, United Kingdom', airportBn: 'লন্ডন গ্যাটউইক বিমানবন্দর', airportEn: 'London Gatwick Airport', subBn: 'LGW, লন্ডন গ্যাটউইক বিমানবন্দর', subEn: 'LGW, London Gatwick Airport' },
  { code: 'MAN', cityBn: 'ম্যানচেস্টার', cityEn: 'Manchester', countryBn: 'ম্যানচেস্টার, যুক্তরাজ্য', countryEn: 'Manchester, United Kingdom', airportBn: 'ম্যানচেস্টার বিমানবন্দর', airportEn: 'Manchester Airport', subBn: 'MAN, ম্যানচেস্টার বিমানবন্দর', subEn: 'MAN, Manchester Airport' },
  { code: 'CDG', cityBn: 'প্যারিস', cityEn: 'Paris', countryBn: 'প্যারিস, ফ্রান্স', countryEn: 'Paris, France', airportBn: 'চার্লস দ্য গল বিমানবন্দর', airportEn: 'Charles de Gaulle Airport', subBn: 'CDG, চার্লস দ্য গল বিমানবন্দর', subEn: 'CDG, Charles de Gaulle Airport' },
  { code: 'FRA', cityBn: 'ফ্রাঙ্কফুর্ট', cityEn: 'Frankfurt', countryBn: 'ফ্রাঙ্কফুর্ট, জার্মানি', countryEn: 'Frankfurt, Germany', airportBn: 'ফ্রাঙ্কফুর্ট বিমানবন্দর', airportEn: 'Frankfurt Airport', subBn: 'FRA, ফ্রাঙ্কফুর্ট বিমানবন্দর', subEn: 'FRA, Frankfurt Airport' },
  { code: 'MUC', cityBn: 'মিউনিখ', cityEn: 'Munich', countryBn: 'মিউনিখ, জার্মানি', countryEn: 'Munich, Germany', airportBn: 'মিউনিখ বিমানবন্দর', airportEn: 'Munich Airport', subBn: 'MUC, মিউনিখ বিমানবন্দর', subEn: 'MUC, Munich Airport' },
  { code: 'AMS', cityBn: 'আমস্টারডাম', cityEn: 'Amsterdam', countryBn: 'আমস্টারডাম, নেদারল্যান্ডস', countryEn: 'Amsterdam, Netherlands', airportBn: 'আমস্টারডাম শিফোল বিমানবন্দর', airportEn: 'Amsterdam Schiphol Airport', subBn: 'AMS, আমস্টারডাম শিফোল বিমানবন্দর', subEn: 'AMS, Amsterdam Schiphol Airport' },
  { code: 'FCO', cityBn: 'রোম', cityEn: 'Rome', countryBn: 'রোম, ইতালি', countryEn: 'Rome, Italy', airportBn: 'লিওনার্দো দা ভিঞ্চি ফিউমিসিনো বিমানবন্দর', airportEn: 'Leonardo da Vinci–Fiumicino Airport', subBn: 'FCO, লিওনার্দো দা ভিঞ্চি ফিউমিসিনো', subEn: 'FCO, Leonardo da Vinci–Fiumicino' },
  { code: 'MAD', cityBn: 'মাদ্রিদ', cityEn: 'Madrid', countryBn: 'মাদ্রিদ, স্পেন', countryEn: 'Madrid, Spain', airportBn: 'মাদ্রিদ বারাজাস বিমানবন্দর', airportEn: 'Adolfo Suárez Madrid–Barajas Airport', subBn: 'MAD, মাদ্রিদ বারাজাস বিমানবন্দর', subEn: 'MAD, Adolfo Suárez Madrid–Barajas' },
  { code: 'ZRH', cityBn: 'জুরিখ', cityEn: 'Zurich', countryBn: 'জুরিখ, সুইজারল্যান্ড', countryEn: 'Zurich, Switzerland', airportBn: 'জুরিখ বিমানবন্দর', airportEn: 'Zurich Airport', subBn: 'ZRH, জুরিখ বিমানবন্দর', subEn: 'ZRH, Zurich Airport' },
  { code: 'VIE', cityBn: 'ভিয়েনা', cityEn: 'Vienna', countryBn: 'ভিয়েনা, অস্ট্রিয়া', countryEn: 'Vienna, Austria', airportBn: 'ভিয়েনা আন্তর্জাতিক বিমানবন্দর', airportEn: 'Vienna International Airport', subBn: 'VIE, ভিয়েনা আন্তর্জাতিক বিমানবন্দর', subEn: 'VIE, Vienna International Airport' },

  // North America
  { code: 'JFK', cityBn: 'নিউ ইয়র্ক (JFK)', cityEn: 'New York JFK', countryBn: 'নিউ ইয়র্ক, যুক্তরাষ্ট্র', countryEn: 'New York, United States', airportBn: 'জন এফ কেনেডি আন্তর্জাতিক বিমানবন্দর', airportEn: 'John F. Kennedy International Airport', subBn: 'JFK, জন এফ কেনেডি আন্তর্জাতিক বি...', subEn: 'JFK, John F. Kennedy International...' },
  { code: 'EWR', cityBn: 'নিউয়ার্ক', cityEn: 'Newark', countryBn: 'নিউ জার্সি, যুক্তরাষ্ট্র', countryEn: 'New Jersey, United States', airportBn: 'নিউয়ার্ক লিবার্টি আন্তর্জাতিক বিমানবন্দর', airportEn: 'Newark Liberty International Airport', subBn: 'EWR, নিউয়ার্ক লিবার্টি আন্তর্জাতিক বি...', subEn: 'EWR, Newark Liberty International...' },
  { code: 'LAX', cityBn: 'লস অ্যাঞ্জেলেস', cityEn: 'Los Angeles', countryBn: 'ক্যালিফোর্নিয়া, যুক্তরাষ্ট্র', countryEn: 'California, United States', airportBn: 'লস অ্যাঞ্জেলেস আন্তর্জাতিক বিমানবন্দর', airportEn: 'Los Angeles International Airport', subBn: 'LAX, লস অ্যাঞ্জেলেস আন্তর্জাতিক বি...', subEn: 'LAX, Los Angeles International Ai...' },
  { code: 'SFO', cityBn: 'সান ফ্রান্সিসকো', cityEn: 'San Francisco', countryBn: 'ক্যালিফোর্নিয়া, যুক্তরাষ্ট্র', countryEn: 'California, United States', airportBn: 'সান ফ্রান্সিসকো আন্তর্জাতিক বিমানবন্দর', airportEn: 'San Francisco International Airport', subBn: 'SFO, সান ফ্রান্সিসকো আন্তর্জাতিক বি...', subEn: 'SFO, San Francisco International...' },
  { code: 'ORD', cityBn: 'শিকাগো', cityEn: 'Chicago', countryBn: 'ইলিনয়, যুক্তরাষ্ট্র', countryEn: 'Illinois, United States', airportBn: "ও'হেয়ার আন্তর্জাতিক বিমানবন্দর", airportEn: "O'Hare International Airport", subBn: "ORD, ও'হেয়ার আন্তর্জাতিক বিমানবন্দর", subEn: "ORD, O'Hare International Airport" },
  { code: 'IAH', cityBn: 'হিউস্টন', cityEn: 'Houston', countryBn: 'টেক্সাস, যুক্তরাষ্ট্র', countryEn: 'Texas, United States', airportBn: 'জর্জ বুশ ইন্টারকন্টিনেন্টাল বিমানবন্দর', airportEn: 'George Bush Intercontinental Airport', subBn: 'IAH, জর্জ বুশ ইন্টারকন্টিনেন্টাল বি...', subEn: 'IAH, George Bush Intercontinental...' },
  { code: 'DFW', cityBn: 'ডালাস', cityEn: 'Dallas', countryBn: 'টেক্সাস, যুক্তরাষ্ট্র', countryEn: 'Texas, United States', airportBn: 'ডালাস ফোর্ট ওয়ার্থ আন্তর্জাতিক বিমানবন্দর', airportEn: 'Dallas Fort Worth International Airport', subBn: 'DFW, ডালাস ফোর্ট ওয়ার্থ আন্তর্জাতিক বি...', subEn: 'DFW, Dallas Fort Worth Internationa...' },
  { code: 'IAD', cityBn: 'ওয়াশিংটন ডিসি', cityEn: 'Washington Dulles', countryBn: 'ভার্জিনিয়া, যুক্তরাষ্ট্র', countryEn: 'Virginia, United States', airportBn: 'ওয়াশিংটন ডাল্লেস আন্তর্জাতিক বিমানবন্দর', airportEn: 'Washington Dulles International Airport', subBn: 'IAD, ওয়াশিংটন ডাল্লেস আন্তর্জাতিক বি...', subEn: 'IAD, Washington Dulles Internationa...' },
  { code: 'YYZ', cityBn: 'টরন্টো', cityEn: 'Toronto', countryBn: 'টরন্টো, কানাডা', countryEn: 'Toronto, Canada', airportBn: 'টরন্টো পিয়ারসন আন্তর্জাতিক বিমানবন্দর', airportEn: 'Toronto Pearson International Airport', subBn: 'YYZ, টরন্টো পিয়ারসন আন্তর্জাতিক বি...', subEn: 'YYZ, Toronto Pearson International...' },
  { code: 'YVR', cityBn: 'ভ্যাঙ্কুভার', cityEn: 'Vancouver', countryBn: 'ভ্যাঙ্কুভার, কানাডা', countryEn: 'Vancouver, Canada', airportBn: 'ভ্যাঙ্কুভার আন্তর্জাতিক বিমানবন্দর', airportEn: 'Vancouver International Airport', subBn: 'YVR, ভ্যাঙ্কুভার আন্তর্জাতিক বিমানবন্দর', subEn: 'YVR, Vancouver International Airport' },
];

function formatLocalIsoDate(dateObj = new Date()) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function TravelSearchSection() {
  const { lang } = useLanguage();

  const todayStr = formatLocalIsoDate();

  const searchCardRef = useRef(null);
  const airportSearchInputRef = useRef(null);
  const departInputRef = useRef(null);
  const returnInputRef = useRef(null);

  const [airportsCatalog, setAirportsCatalog] = useState(INITIAL_AIRPORTS);
  const [tripType, setTripType] = useState('oneWay');
  const [fromCode, setFromCode] = useState('DAC');
  const [toCode, setToCode] = useState('CXB');

  const [openDropdown, setOpenDropdown] = useState(null);
  const [airportQuery, setAirportQuery] = useState('');
  const [remoteAirports, setRemoteAirports] = useState([]);
  const [loadingAirports, setLoadingAirports] = useState(false);
  const [travelerPopoverOpen, setTravelerPopoverOpen] = useState(false);

  const [departDate, setDepartDate] = useState(todayStr);
  const [returnDate, setReturnDate] = useState('');
  const [travelers, setTravelers] = useState(1);
  const [cabinClass, setCabinClass] = useState('Economy');

  const [secondLegTo, setSecondLegTo] = useState('JED');
  const [secondLegDate, setSecondLegDate] = useState(todayStr);

  const [searchingFlights, setSearchingFlights] = useState(false);
  const [rawFlightResults, setRawFlightResults] = useState([]);
  const [selectedFlightId, setSelectedFlightId] = useState('');

  // Per-flight seat category & expanded details state
  const [flightSeatMap, setFlightSeatMap] = useState({});
  const [expandedFlightIds, setExpandedFlightIds] = useState({});

  // Sidebar filter states
  const [selectedAirlines, setSelectedAirlines] = useState([]);
  const [showAllAirlines, setShowAllAirlines] = useState(false);
  const [selectedStops, setSelectedStops] = useState([]);
  const [selectedDepSlots, setSelectedDepSlots] = useState([]);
  const [selectedLayoverSlots, setSelectedLayoverSlots] = useState([]);
  const [priceMin, setPriceMin] = useState(0);
  const [priceMax, setPriceMax] = useState(500000);

  const [showContactForm, setShowContactForm] = useState(false);
  const [contact, setContact] = useState({
    name: '',
    phone: '',
    email: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const airportMap = airportsCatalog.reduce((acc, item) => {
    acc[item.code] = item;
    return acc;
  }, {});

  const formatBDT = (amount) => `৳${Number(amount || 0).toLocaleString('en-US')}`;

  // Compute each flight's own seat class & fare
  const flightsWithSeatFare = useMemo(() => {
    const pax = Math.max(1, Number(travelers) || 1);
    return rawFlightResults.map((flt) => {
      const seatClass = flightSeatMap[flt.id] || cabinClass || 'Economy';
      const baseEconomy = Number(flt.baseEconomyPerPerson || flt.pricePerPerson || 0);
      const multiplier = SEAT_MULTIPLIER_MAP[seatClass] || 1;
      const pricePerPerson = Math.round((baseEconomy * multiplier) / 100) * 100;
      const totalCost = pricePerPerson * pax;
      return {
        ...flt,
        seatClass,
        pricePerPerson,
        totalCost,
      };
    });
  }, [rawFlightResults, flightSeatMap, cabinClass, travelers]);

  // Price bounds across results
  const { minPossiblePrice, maxPossiblePrice } = useMemo(() => {
    if (flightsWithSeatFare.length === 0) {
      return { minPossiblePrice: 0, maxPossiblePrice: 500000 };
    }
    const prices = flightsWithSeatFare.map((f) => f.totalCost);
    const minVal = Math.min(...prices);
    const maxVal = Math.max(...prices);
    return {
      minPossiblePrice: minVal,
      maxPossiblePrice: maxVal === minVal ? minVal + 5000 : maxVal,
    };
  }, [flightsWithSeatFare]);

  const uniqueAirlines = useMemo(() => {
    const map = new Map();
    for (const f of flightsWithSeatFare) {
      if (f.airlineName && !map.has(f.airlineName)) {
        map.set(f.airlineName, {
          name: f.airlineName,
          iata: f.airlineIata || f.airlineName.slice(0, 2).toUpperCase(),
        });
      }
    }
    return Array.from(map.values());
  }, [flightsWithSeatFare]);

  // Apply sidebar filters
  const filteredFlights = useMemo(() => {
    return flightsWithSeatFare.filter((flt) => {
      if (selectedAirlines.length > 0 && !selectedAirlines.includes(flt.airlineName)) {
        return false;
      }

      if (selectedStops.length > 0) {
        const stopsCount = Number(flt.stops || 0);
        const matchesStop = selectedStops.some((st) => {
          if (st === 'non-stop') return stopsCount === 0;
          if (st === '1-stop') return stopsCount === 1;
          if (st === '2-plus') return stopsCount >= 2;
          return false;
        });
        if (!matchesStop) return false;
      }

      if (flt.totalCost < priceMin || flt.totalCost > priceMax) {
        return false;
      }

      if (selectedDepSlots.length > 0) {
        const hr = Number(flt.departureHour ?? 9);
        const matchesSlot = selectedDepSlots.some((slotId) => {
          const slot = DEPARTURE_SLOTS.find((s) => s.id === slotId);
          return slot ? hr >= slot.minH && hr < slot.maxH : true;
        });
        if (!matchesSlot) return false;
      }

      if (selectedLayoverSlots.length > 0) {
        const lay = Number(flt.layoverHours ?? 0);
        const matchesLayover = selectedLayoverSlots.some((slotId) => {
          const slot = LAYOVER_SLOTS.find((s) => s.id === slotId);
          return slot ? lay >= slot.minH && lay < slot.maxH : true;
        });
        if (!matchesLayover) return false;
      }

      return true;
    });
  }, [
    flightsWithSeatFare,
    selectedAirlines,
    selectedStops,
    priceMin,
    priceMax,
    selectedDepSlots,
    selectedLayoverSlots,
  ]);

  const selectedFlight =
    filteredFlights.find((f) => f.id === selectedFlightId) ||
    flightsWithSeatFare.find((f) => f.id === selectedFlightId) ||
    filteredFlights[0] ||
    null;

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (searchCardRef.current && !searchCardRef.current.contains(event.target)) {
        setOpenDropdown(null);
        setTravelerPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (openDropdown && airportSearchInputRef.current) {
      airportSearchInputRef.current.focus();
    }
  }, [openDropdown]);

  useEffect(() => {
    const trimmed = airportQuery.trim();
    if (!openDropdown || trimmed.length < 2) {
      setRemoteAirports([]);
      setLoadingAirports(false);
      return;
    }

    let cancelled = false;
    setLoadingAirports(true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/backend/airports?q=${encodeURIComponent(trimmed)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data?.airports)) {
          setRemoteAirports(data.airports);
        }
      } catch {
        // Keep local matches on error
      } finally {
        if (!cancelled) setLoadingAirports(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [airportQuery, openDropdown]);

  const toggleAirportDropdown = (field) => {
    setTravelerPopoverOpen(false);
    if (openDropdown === field) {
      setOpenDropdown(null);
      setAirportQuery('');
    } else {
      setOpenDropdown(field);
      setAirportQuery('');
    }
  };

  const selectAirport = (airportObj) => {
    setAirportsCatalog((prev) =>
      prev.some((a) => a.code === airportObj.code) ? prev : [...prev, airportObj]
    );

    if (openDropdown === 'from') {
      setFromCode(airportObj.code);
    } else if (openDropdown === 'to') {
      setToCode(airportObj.code);
    }
    setOpenDropdown(null);
    setAirportQuery('');
    setSubmittedSuccess(false);
  };

  const swapLocations = (e) => {
    e.stopPropagation();
    const prevFrom = fromCode;
    setFromCode(toCode);
    setToCode(prevFrom);
    setSubmittedSuccess(false);
  };

  const openCalendarPicker = (inputRef) => {
    setOpenDropdown(null);
    setTravelerPopoverOpen(false);
    const el = inputRef?.current;
    if (!el) return;
    el.focus();
    if (typeof el.showPicker === 'function') {
      try {
        el.showPicker();
      } catch {
        // Fallback when showPicker is blocked or unsupported
      }
    }
  };

  const handleDepartChange = (e) => {
    const nextDepart = e.target.value;
    if (!nextDepart) return;
    setDepartDate(nextDepart);
    setErrorMsg('');

    if (returnDate && returnDate < nextDepart) {
      setReturnDate(nextDepart);
    }
    if (secondLegDate && secondLegDate < nextDepart) {
      setSecondLegDate(nextDepart);
    }
  };

  const handleReturnChange = (e) => {
    const nextReturn = e.target.value;
    if (!nextReturn) return;
    const minAllowed = departDate || todayStr;
    const clampedReturn = nextReturn < minAllowed ? minAllowed : nextReturn;
    setReturnDate(clampedReturn);
    setErrorMsg('');

    if (clampedReturn && tripType === 'oneWay') {
      setTripType('roundWay');
    }
  };

  const formatReferenceDate = (isoDate) => {
    if (!isoDate) return '';
    const parsed = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    const day = String(parsed.getDate()).padStart(2, '0');
    const month = parsed.toLocaleDateString('en-US', { month: 'short' });
    const year = String(parsed.getFullYear()).slice(-2);
    return `${day} ${month}'${year}`;
  };

  const formatWeekday = (isoDate) => {
    if (!isoDate) return '';
    const parsed = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return '';
    return parsed.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
      weekday: 'long',
    });
  };

  const fromAirport = airportMap[fromCode] || INITIAL_AIRPORTS[0];
  const toAirport = airportMap[toCode] || INITIAL_AIRPORTS[1];
  const secondToAirport = airportMap[secondLegTo] || INITIAL_AIRPORTS[8];

  const q = airportQuery.trim().toLowerCase();
  const localMatches = airportsCatalog.filter((ap) => {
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
  });

  const filteredAirports = (() => {
    const seen = new Set(localMatches.map((a) => a.code));
    const combined = [...localMatches];
    for (const r of remoteAirports) {
      if (!seen.has(r.code)) {
        seen.add(r.code);
        combined.push(r);
      }
    }
    return combined;
  })();

  const getTripTypeLabel = (targetLang) => {
    if (tripType === 'oneWay') return targetLang === 'bn' ? 'ওয়ান ওয়ে' : 'One Way';
    if (tripType === 'roundWay') return targetLang === 'bn' ? 'রাউন্ড ওয়ে' : 'Round Way';
    return targetLang === 'bn' ? 'মাল্টি সিটি' : 'Multi City';
  };

  const getSeatLabel = (seatVal, targetLang) => {
    const found = SEAT_CATEGORIES.find((s) => s.value === seatVal);
    if (!found) return seatVal;
    return targetLang === 'bn' ? found.labelBn : found.labelEn;
  };

  const toggleFilterItem = (list, setList, value) => {
    setList((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const resetAllFilters = () => {
    setSelectedAirlines([]);
    setSelectedStops([]);
    setSelectedDepSlots([]);
    setSelectedLayoverSlots([]);
    setPriceMin(minPossiblePrice);
    setPriceMax(maxPossiblePrice);
  };

  const handleFlightSeatChange = (flightId, nextSeat) => {
    setFlightSeatMap((prev) => ({ ...prev, [flightId]: nextSeat }));
    setSelectedFlightId(flightId);
  };

  const toggleFlightDetails = (flightId) => {
    setExpandedFlightIds((prev) => ({ ...prev, [flightId]: !prev[flightId] }));
  };

  const handleProceedToContact = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmittedSuccess(false);
    setOpenDropdown(null);
    setTravelerPopoverOpen(false);

    if (!departDate) {
      setErrorMsg(
        lang === 'bn' ? 'অনুগ্রহ করে যাত্রার তারিখ নির্বাচন করুন।' : 'Please select a departure date.'
      );
      return;
    }

    if (tripType === 'roundWay' && !returnDate) {
      setErrorMsg(
        lang === 'bn'
          ? 'রাউন্ড ওয়ে ফ্লাইটের জন্য ফেরার তারিখ নির্বাচন করুন।'
          : 'Please select a return date for Round Way.'
      );
      return;
    }

    if (returnDate && returnDate < departDate) {
      setErrorMsg(
        lang === 'bn'
          ? 'ফেরার তারিখ যাত্রার তারিখের আগে হতে পারবে না।'
          : 'Return date cannot be earlier than departure date.'
      );
      return;
    }

    setSearchingFlights(true);
    try {
      const params = new URLSearchParams({
        from: fromAirport.code,
        to: toAirport.code,
        tripType,
        cabinClass,
        travelers: String(travelers),
      });
      const res = await fetch(`/backend/flights?${params.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Could not load flight costs');
      }
      const list = Array.isArray(data?.flights) ? data.flights : [];
      setRawFlightResults(list);
      setSelectedFlightId(list[0]?.id || '');

      const defaultSeatMap = {};
      list.forEach((f) => {
        defaultSeatMap[f.id] = cabinClass || 'Economy';
      });
      setFlightSeatMap(defaultSeatMap);

      const prices = list.map((f) => f.totalCost || f.pricePerPerson || 0);
      if (prices.length > 0) {
        const minP = Math.min(...prices);
        const maxP = Math.max(...prices);
        setPriceMin(minP);
        setPriceMax(maxP === minP ? minP + 5000 : maxP);
      }

      setSelectedAirlines([]);
      setSelectedStops([]);
      setSelectedDepSlots([]);
      setSelectedLayoverSlots([]);
      setShowContactForm(true);
    } catch (err) {
      setErrorMsg(
        lang === 'bn'
          ? `ফ্লাইট ভাড়া আনতে সমস্যা হয়েছে: ${err.message}`
          : `Failed to fetch flight cost: ${err.message}`
      );
    } finally {
      setSearchingFlights(false);
    }
  };

  const handleSendFlightRequest = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    const activeSeat = selectedFlight?.seatClass || cabinClass;

    const flightData = {
      tripType: getTripTypeLabel('en'),
      tripTypeBn: getTripTypeLabel('bn'),
      from: `${fromAirport.cityEn} (${fromAirport.code})`,
      fromBn: `${fromAirport.cityBn} (${fromAirport.code})`,
      to: `${toAirport.cityEn} (${toAirport.code})`,
      toBn: `${toAirport.cityBn} (${toAirport.code})`,
      departDate,
      returnDate: returnDate || 'N/A',
      secondLeg:
        tripType === 'multiCity'
          ? `${toAirport.cityEn} (${toAirport.code}) → ${secondToAirport.cityEn} (${secondToAirport.code}) on ${secondLegDate}`
          : 'N/A',
      travelers,
      cabinClass: activeSeat,
      airline: selectedFlight
        ? `${selectedFlight.airlineName} (${selectedFlight.flightNumber})`
        : 'N/A',
      departureTime: selectedFlight?.departureTime || 'N/A',
      arrivalTime: selectedFlight?.arrivalTime || 'N/A',
      pricePerPerson: selectedFlight?.pricePerPerson || 0,
      totalFlightCost: selectedFlight?.totalCost || 0,
    };

    try {
      const res = await fetch('/backend/send-flight-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact,
          flightData,
          lang,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to send request');
      }

      setSubmittedSuccess(true);
    } catch (err) {
      setErrorMsg(
        lang === 'bn'
          ? `ইমেইল পাঠাতে সমস্যা হয়েছে: ${err.message}`
          : `Failed to send request: ${err.message}`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const visibleAirlines = showAllAirlines ? uniqueAirlines : uniqueAirlines.slice(0, 5);

  return (
    <section
      id="flight-ticketing"
      className="ref-search-section"
      aria-label="Flight Ticketing"
    >
      <div className="container ref-search-container">
        <div className="ref-tabs-floating">
          <div className="ref-tab-active">
            <span className="ref-tab-icon" aria-hidden="true">
              ✈
            </span>
            <span>{lang === 'bn' ? 'ফ্লাইট' : 'Flight'}</span>
          </div>
        </div>

        <div ref={searchCardRef} className="ref-search-card">
          <form onSubmit={handleProceedToContact} noValidate>
            <div className="ref-trip-row">
              <label className={`ref-radio-item ${tripType === 'oneWay' ? 'is-active' : ''}`}>
                <input
                  type="radio"
                  name="refTripType"
                  checked={tripType === 'oneWay'}
                  onChange={() => {
                    setTripType('oneWay');
                    setSubmittedSuccess(false);
                  }}
                />
                <span>{lang === 'bn' ? 'ওয়ান ওয়ে' : 'One Way'}</span>
              </label>

              <label className={`ref-radio-item ${tripType === 'roundWay' ? 'is-active' : ''}`}>
                <input
                  type="radio"
                  name="refTripType"
                  checked={tripType === 'roundWay'}
                  onChange={() => {
                    setTripType('roundWay');
                    setSubmittedSuccess(false);
                  }}
                />
                <span>{lang === 'bn' ? 'রাউন্ড ওয়ে' : 'Round Way'}</span>
              </label>

              <label className={`ref-radio-item ${tripType === 'multiCity' ? 'is-active' : ''}`}>
                <input
                  type="radio"
                  name="refTripType"
                  checked={tripType === 'multiCity'}
                  onChange={() => {
                    setTripType('multiCity');
                    setSubmittedSuccess(false);
                  }}
                />
                <span>{lang === 'bn' ? 'মাল্টি সিটি' : 'Multi City'}</span>
              </label>
            </div>

            <div className="ref-fields-strip">
              {/* FROM */}
              <div
                className={`ref-box ref-box-from ${openDropdown === 'from' ? 'is-focused' : ''}`}
                onClick={() => toggleAirportDropdown('from')}
              >
                <span className="ref-box-label">{lang === 'bn' ? 'যাত্রা শুরু' : 'FROM'}</span>
                <strong className="ref-box-main">
                  {lang === 'bn' ? fromAirport.cityBn : fromAirport.cityEn}
                </strong>
                <span className="ref-box-sub">
                  {lang === 'bn' ? fromAirport.subBn : fromAirport.subEn}
                </span>

                <button
                  type="button"
                  className="ref-swap-circle"
                  onClick={swapLocations}
                  aria-label="Swap From and To"
                  title={lang === 'bn' ? 'অদলবদল করুন' : 'Swap'}
                >
                  ⇄
                </button>
              </div>

              {/* TO */}
              <div
                className={`ref-box ref-box-to ${openDropdown === 'to' ? 'is-focused' : ''}`}
                onClick={() => toggleAirportDropdown('to')}
              >
                <span className="ref-box-label">{lang === 'bn' ? 'গন্তব্য' : 'TO'}</span>
                <strong className="ref-box-main">
                  {lang === 'bn' ? toAirport.cityBn : toAirport.cityEn}
                </strong>
                <span className="ref-box-sub">
                  {lang === 'bn' ? toAirport.subBn : toAirport.subEn}
                </span>
              </div>

              {/* DEPARTURE + RETURN JOINED DATE GROUP */}
              <div className="ref-dates-group">
                <div
                  className="ref-date-cell"
                  onClick={() => openCalendarPicker(departInputRef)}
                >
                  <span className="ref-box-label">
                    {lang === 'bn' ? 'যাত্রার তারিখ' : 'DEPARTURE DATE'}
                  </span>
                  <strong className="ref-date-display">
                    {departDate ? formatReferenceDate(departDate) : formatReferenceDate(todayStr)}
                  </strong>
                  <span className="ref-box-sub">
                    {departDate ? formatWeekday(departDate) : formatWeekday(todayStr)}
                  </span>
                  <input
                    ref={departInputRef}
                    type="date"
                    aria-label="Departure Date"
                    className="ref-native-date-overlay"
                    value={departDate || todayStr}
                    min={todayStr}
                    onChange={handleDepartChange}
                  />
                </div>

                <div
                  className="ref-date-cell ref-date-cell-return"
                  onClick={() => openCalendarPicker(returnInputRef)}
                >
                  <span className="ref-box-label">
                    {lang === 'bn' ? 'ফেরার তারিখ' : 'RETURN DATE'}
                  </span>
                  {returnDate ? (
                    <>
                      <strong className="ref-date-display">
                        {formatReferenceDate(returnDate)}
                      </strong>
                      <span className="ref-box-sub">{formatWeekday(returnDate)}</span>
                    </>
                  ) : (
                    <span className="ref-return-promo">
                      {lang === 'bn'
                        ? 'রিটার্ন ফ্লাইটে আরও সাশ্রয় করুন'
                        : 'Save more on return flight'}
                    </span>
                  )}
                  <input
                    ref={returnInputRef}
                    type="date"
                    aria-label="Return Date"
                    className="ref-native-date-overlay"
                    value={returnDate || departDate || todayStr}
                    min={departDate || todayStr}
                    onChange={handleReturnChange}
                  />
                </div>
              </div>

              {/* TRAVELER, SEAT CLASS */}
              <div
                className="ref-box ref-box-traveler"
                onClick={() => {
                  setOpenDropdown(null);
                  setTravelerPopoverOpen((prev) => !prev);
                }}
              >
                <span className="ref-box-label">
                  {lang === 'bn' ? 'যাত্রী ও সিট ক্লাস' : 'TRAVELER, CLASS'}
                </span>
                <strong className="ref-box-main">
                  {travelers}{' '}
                  {lang === 'bn'
                    ? 'জন যাত্রী'
                    : travelers > 1
                    ? 'Travelers'
                    : 'Traveler'}
                </strong>
                <span className="ref-box-sub">{getSeatLabel(cabinClass, lang)}</span>

                {travelerPopoverOpen && (
                  <div
                    className="ref-traveler-popover"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="ref-pop-row">
                      <span>{lang === 'bn' ? 'যাত্রী সংখ্যা' : 'Travelers'}</span>
                      <div className="ref-pop-counter">
                        <button
                          type="button"
                          onClick={() => setTravelers(Math.max(1, travelers - 1))}
                        >
                          −
                        </button>
                        <strong>{travelers}</strong>
                        <button
                          type="button"
                          onClick={() => setTravelers(travelers + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="ref-pop-class-row">
                      {SEAT_CATEGORIES.map((seat) => (
                        <button
                          key={seat.value}
                          type="button"
                          className={`ref-class-chip ${cabinClass === seat.value ? 'active' : ''}`}
                          onClick={() => setCabinClass(seat.value)}
                        >
                          {lang === 'bn' ? seat.labelBn : seat.labelEn}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Searchable Airport Dropdown Popover */}
              {openDropdown && (
                <div
                  className={`ref-airport-popover ${
                    openDropdown === 'from' ? 'align-from' : 'align-to'
                  }`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="ref-popover-search-wrap">
                    <span className="ref-popover-search-ico" aria-hidden="true">
                      🔍
                    </span>
                    <input
                      ref={airportSearchInputRef}
                      type="text"
                      className="ref-popover-search-input"
                      placeholder={
                        lang === 'bn'
                          ? 'বিশ্বের যেকোনো এয়ারপোর্ট বা শহর খুঁজুন...'
                          : 'Search any airport, city or IATA code'
                      }
                      value={airportQuery}
                      onChange={(e) => setAirportQuery(e.target.value)}
                    />
                  </div>

                  <div className="ref-popover-list" role="listbox">
                    {loadingAirports && filteredAirports.length === 0 ? (
                      <div className="ref-airport-empty">
                        {lang === 'bn'
                          ? 'বিশ্বব্যাপী এয়ারপোর্ট খোঁজা হচ্ছে...'
                          : 'Searching worldwide airports...'}
                      </div>
                    ) : filteredAirports.length > 0 ? (
                      filteredAirports.map((ap) => (
                        <button
                          key={ap.code}
                          type="button"
                          className="ref-airport-row"
                          onClick={() => selectAirport(ap)}
                        >
                          <span className="ref-plane-ico" aria-hidden="true">
                            ✈
                          </span>
                          <div className="ref-airport-row-text">
                            <div className="ref-airport-row-title">
                              {lang === 'bn' ? ap.airportBn : ap.airportEn},{' '}
                              <span className="ref-airport-code">{ap.code}</span>
                            </div>
                            <div className="ref-airport-row-sub">
                              {lang === 'bn' ? ap.countryBn : ap.countryEn}
                            </div>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="ref-airport-empty">
                        {lang === 'bn' ? 'কোনো এয়ারপোর্ট পাওয়া যায়নি' : 'No matching airport'}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {tripType === 'multiCity' && (
              <div className="multicity-extra-row">
                <div className="multicity-field">
                  <label>{lang === 'bn' ? 'পরবর্তী গন্তব্য' : 'Next Destination'}</label>
                  <select
                    value={secondLegTo}
                    onChange={(e) => setSecondLegTo(e.target.value)}
                  >
                    {airportsCatalog.map((ap) => (
                      <option key={ap.code} value={ap.code}>
                        {lang === 'bn'
                          ? `${ap.cityBn} (${ap.code})`
                          : `${ap.cityEn} (${ap.code})`}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="multicity-field">
                  <label>{lang === 'bn' ? 'পরবর্তী ফ্লাইটের তারিখ' : 'Next Flight Date'}</label>
                  <input
                    type="date"
                    min={departDate || todayStr}
                    value={secondLegDate || departDate || todayStr}
                    onChange={(e) => setSecondLegDate(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="ref-search-btn-wrap">
              <button type="submit" className="ref-yellow-btn" disabled={searchingFlights}>
                {searchingFlights
                  ? lang === 'bn'
                    ? 'ভাড়া দেখা হচ্ছে...'
                    : 'Checking Cost...'
                  : lang === 'bn'
                  ? 'সাবমিট '
                  : 'Submit'}
              </button>
            </div>
          </form>

          {errorMsg && <div className="portal-error-box">{errorMsg}</div>}

          {showContactForm && (
            <div className="flight-contact-panel">
              <div className="flight-summary-strip">
                <span className="flight-summary-icon" aria-hidden="true">✈</span>
                <div className="flight-summary-copy">
                  <strong>
                    {lang === 'bn' ? 'নির্বাচিত ফ্লাইট তথ্য' : 'Selected Flight Details'}
                  </strong>
                  <span>
                  {lang === 'bn'
                    ? `${fromAirport.cityBn} (${fromAirport.code}) → ${toAirport.cityBn} (${toAirport.code}) • ${getTripTypeLabel('bn')} • ${departDate}${returnDate ? ` ↔ ${returnDate}` : ''}`
                    : `${fromAirport.cityEn} (${fromAirport.code}) → ${toAirport.cityEn} (${toAirport.code}) • ${getTripTypeLabel('en')} • ${departDate}${returnDate ? ` ↔ ${returnDate}` : ''}`}
                  </span>
                </div>
                <span className="flight-summary-travelers">👤 {travelers} {lang === 'bn' ? 'জন' : travelers > 1 ? 'Travelers' : 'Traveler'}</span>
              </div>

              {/* Filters Sidebar + Flight Results Layout */}
              <div className="flight-results-layout">
                <aside className="flight-filters-sidebar" aria-label="Flight Filters">
                  <div className="filters-top-bar">
                    <h3>{lang === 'bn' ? 'ফিল্টার' : 'Filters'}</h3>
                    <button
                      type="button"
                      className="filters-reset-btn"
                      onClick={resetAllFilters}
                    >
                      {lang === 'bn' ? 'রিসেট' : 'Reset'}
                    </button>
                  </div>

                  {/* Airlines */}
                  <div className="filter-group">
                    <h4>{lang === 'bn' ? 'এয়ারলাইন্স' : 'Airlines'}</h4>
                    <div className="filter-check-list">
                      {visibleAirlines.map((air) => (
                        <label key={air.name} className="filter-checkbox-row">
                          <input
                            type="checkbox"
                            checked={selectedAirlines.includes(air.name)}
                            onChange={() =>
                              toggleFilterItem(
                                selectedAirlines,
                                setSelectedAirlines,
                                air.name
                              )
                            }
                          />
                          <span className="airline-badge-mini">{air.iata}</span>
                          <span className="filter-label-text">{air.name}</span>
                        </label>
                      ))}
                    </div>
                    {uniqueAirlines.length > 5 && (
                      <button
                        type="button"
                        className="filter-more-link"
                        onClick={() => setShowAllAirlines((prev) => !prev)}
                      >
                        {showAllAirlines
                          ? lang === 'bn'
                            ? 'কম দেখুন'
                            : 'Less'
                          : lang === 'bn'
                          ? 'আরও দেখুন'
                          : 'More'}
                      </button>
                    )}
                  </div>

                  {/* Stops */}
                  <div className="filter-group">
                    <h4>{lang === 'bn' ? 'স্টপস' : 'Stops'}</h4>
                    <div className="filter-check-list">
                      <label className="filter-checkbox-row">
                        <input
                          type="checkbox"
                          checked={selectedStops.includes('non-stop')}
                          onChange={() =>
                            toggleFilterItem(selectedStops, setSelectedStops, 'non-stop')
                          }
                        />
                        <span className="filter-label-text">
                          {lang === 'bn' ? 'নন-স্টপ' : 'Non-Stop'}
                        </span>
                      </label>
                      <label className="filter-checkbox-row">
                        <input
                          type="checkbox"
                          checked={selectedStops.includes('1-stop')}
                          onChange={() =>
                            toggleFilterItem(selectedStops, setSelectedStops, '1-stop')
                          }
                        />
                        <span className="filter-label-text">
                          {lang === 'bn' ? '১ স্টপ' : '1 Stop'}
                        </span>
                      </label>
                      <label className="filter-checkbox-row">
                        <input
                          type="checkbox"
                          checked={selectedStops.includes('2-plus')}
                          onChange={() =>
                            toggleFilterItem(selectedStops, setSelectedStops, '2-plus')
                          }
                        />
                        <span className="filter-label-text">
                          {lang === 'bn' ? '২ স্টপ বা তার বেশি' : '2 Stops or more'}
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Price Range */}
                  <div className="filter-group">
                    <h4>{lang === 'bn' ? 'মূল্যসীমা' : 'Price Range'}</h4>
                    <div className="dual-range-wrap">
                      <input
                        type="range"
                        min={minPossiblePrice}
                        max={maxPossiblePrice}
                        step={100}
                        value={Math.min(priceMin, priceMax)}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setPriceMin(Math.min(v, priceMax));
                        }}
                      />
                      <input
                        type="range"
                        min={minPossiblePrice}
                        max={maxPossiblePrice}
                        step={100}
                        value={Math.max(priceMin, priceMax)}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setPriceMax(Math.max(v, priceMin));
                        }}
                      />
                    </div>
                    <div className="price-range-labels">
                      <div>
                        <span>{lang === 'bn' ? 'সর্বনিম্ন' : 'Min'}</span>
                        <strong>BDT {Number(priceMin).toLocaleString('en-US')}</strong>
                      </div>
                      <div className="text-right">
                        <span>{lang === 'bn' ? 'সর্বোচ্চ' : 'Max'}</span>
                        <strong>BDT {Number(priceMax).toLocaleString('en-US')}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Flight Time / Departure Time */}
                  <div className="filter-group">
                    <h4>{lang === 'bn' ? 'ফ্লাইটের সময়' : 'Flight Time'}</h4>
                    <div className="filter-sub-caption">
                      {lang === 'bn' ? 'যাত্রার সময়' : 'Departure Time'}
                    </div>
                    <div className="slot-grid-4">
                      {DEPARTURE_SLOTS.map((slot) => {
                        const active = selectedDepSlots.includes(slot.id);
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            className={`slot-chip ${active ? 'is-active' : ''}`}
                            onClick={() =>
                              toggleFilterItem(
                                selectedDepSlots,
                                setSelectedDepSlots,
                                slot.id
                              )
                            }
                          >
                            <span className="slot-ico">{slot.icon}</span>
                            <span>{slot.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Layover Time */}
                  <div className="filter-group filter-group-last">
                    <h4>{lang === 'bn' ? 'লে-ওভার সময়' : 'Layover Time'}</h4>
                    <div className="slot-grid-4">
                      {LAYOVER_SLOTS.map((slot) => {
                        const active = selectedLayoverSlots.includes(slot.id);
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            className={`slot-chip ${active ? 'is-active' : ''}`}
                            onClick={() =>
                              toggleFilterItem(
                                selectedLayoverSlots,
                                setSelectedLayoverSlots,
                                slot.id
                              )
                            }
                          >
                            <span>{slot.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </aside>

                {/* Flight Cards Column */}
                <div className="flight-cards-column">
                  <div className="flight-results-toolbar">
                    <strong>
                      {lang === 'bn'
                        ? `ফ্লাইটসমূহ (${filteredFlights.length})`
                        : `Flights (${filteredFlights.length})`}
                    </strong>
                  </div>

                  {filteredFlights.length === 0 ? (
                    <div className="no-flights-box">
                      <p>
                        {lang === 'bn'
                          ? 'নির্বাচিত ফিল্টার অনুযায়ী কোনো ফ্লাইট পাওয়া যায়নি।'
                          : 'No flights match your selected filters.'}
                      </p>
                      <button
                        type="button"
                        className="filters-reset-btn"
                        onClick={resetAllFilters}
                      >
                        {lang === 'bn' ? 'ফিল্টার রিসেট করুন' : 'Reset Filters'}
                      </button>
                    </div>
                  ) : (
                    <div className="flight-cards-stack">
                      {filteredFlights.map((flt) => {
                        const isSelected = selectedFlight?.id === flt.id;
                        const isExpanded = Boolean(expandedFlightIds[flt.id]);

                        return (
                          <div
                            key={flt.id}
                            className={`flight-item-card ${isSelected ? 'is-selected' : ''}`}
                            onClick={() => setSelectedFlightId(flt.id)}
                          >
                            <div className="flight-item-main">
                              <div className="flight-item-info">
                                <div className="flight-item-title-row">
                                  <strong>
                                    {flt.airlineName} ({flt.flightNumber})
                                  </strong>
                                  <span className="flight-stop-badge">
                                    {flt.stops === 0
                                      ? lang === 'bn'
                                        ? 'নন-স্টপ'
                                        : 'Non-Stop'
                                      : `${flt.stops} ${
                                          lang === 'bn' ? 'স্টপ' : 'Stop'
                                        }`}
                                  </span>
                                </div>

                                <div className="flight-route-line">
                                  {flt.fromIata} → {flt.toIata}
                                </div>

                                <div className="flight-times-pill">
                                  <span>
                                    🛫{' '}
                                    {lang === 'bn' ? 'ছাড়বে:' : 'Departure:'}{' '}
                                    <b>{flt.departureTime}</b>
                                  </span>
                                  <span>
                                    🛬{' '}
                                    {lang === 'bn' ? 'পৌঁছাবে:' : 'Arrival:'}{' '}
                                    <b>{flt.arrivalTime}</b>
                                  </span>
                                </div>

                                {/* Seat Class selector on every flight */}
                                <div
                                  className="per-flight-controls"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <label className="per-flight-seat-label">
                                    <span>
                                      {lang === 'bn' ? 'সিট ক্লাস:' : 'Seat Class:'}
                                    </span>
                                    <select
                                      value={flt.seatClass}
                                      onChange={(e) =>
                                        handleFlightSeatChange(flt.id, e.target.value)
                                      }
                                    >
                                      {SEAT_CATEGORIES.map((seat) => (
                                        <option key={seat.value} value={seat.value}>
                                          {lang === 'bn' ? seat.labelBn : seat.labelEn}
                                        </option>
                                      ))}
                                    </select>
                                  </label>

                                  <button
                                    type="button"
                                    className="flight-details-btn"
                                    onClick={() => toggleFlightDetails(flt.id)}
                                  >
                                    {isExpanded
                                      ? lang === 'bn'
                                        ? 'বিস্তারিত লুকান ▲'
                                        : 'Hide Details ▲'
                                      : lang === 'bn'
                                      ? 'ফ্লাইট বিস্তারিত ▼'
                                      : 'Flight Details ▼'}
                                  </button>
                                </div>
                              </div>

                              <div className="flight-item-price">
                                <strong>{formatBDT(flt.totalCost)}</strong>
                                <span>
                                  {formatBDT(flt.pricePerPerson)}/pax •{' '}
                                  {getSeatLabel(flt.seatClass, lang)}
                                </span>
                              </div>
                            </div>

                            {isExpanded && (
                              <div
                                className="flight-details-drawer"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="details-grid">
                                  <div>
                                    <small>
                                      {lang === 'bn' ? 'এয়ারলাইন ও কোড' : 'Airline & Flight'}
                                    </small>
                                    <strong>
                                      {flt.airlineName} ({flt.flightNumber})
                                    </strong>
                                  </div>
                                  <div>
                                    <small>
                                      {lang === 'bn' ? 'রুট ও সময়সূচী' : 'Route & Schedule'}
                                    </small>
                                    <strong>
                                      {flt.fromIata} ({flt.departureTime}) → {flt.toIata} (
                                      {flt.arrivalTime})
                                    </strong>
                                  </div>
                                  <div>
                                    <small>
                                      {lang === 'bn' ? 'সিট ক্লাস ও স্টপ' : 'Seat Class & Stops'}
                                    </small>
                                    <strong>
                                      {getSeatLabel(flt.seatClass, lang)} •{' '}
                                      {flt.stops === 0
                                        ? lang === 'bn'
                                          ? 'নন-স্টপ'
                                          : 'Non-Stop'
                                        : `${flt.stops} Stop (${flt.layoverHours}h layover)`}
                                    </strong>
                                  </div>
                                  <div>
                                    <small>
                                      {lang === 'bn' ? 'ব্যাগেজ ও স্ট্যাটাস' : 'Baggage & Status'}
                                    </small>
                                    <strong>
                                      {flt.baggage} • {flt.status}
                                    </strong>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {submittedSuccess ? (
                <div className="portal-success-box">
                  <h4>
                    ✓{' '}
                    {lang === 'bn'
                      ? 'আপনার ফ্লাইট ও যোগাযোগের তথ্য পাঠানো হয়েছে!'
                      : 'Your Flight & Contact Details Have Been Sent!'}
                  </h4>
                  <p>
                    {lang === 'bn'
                      ? 'অ্যাডমিনকে বিস্তারিত পাঠানো হয়েছে এবং আপনার ইমেইলে একটি ধন্যবাদ বার্তা ও ফ্লাইট সারাংশ পাঠানো হয়েছে।'
                      : 'Details were sent to our admin team and a thank-you email with your flight summary was sent to your email.'}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSendFlightRequest} className="flight-contact-form">
                  <h4>
                    {lang === 'bn'
                      ? 'আপনার যোগাযোগের তথ্য দিন'
                      : 'Please Share Your Contact Details'}
                  </h4>
                  <p>
                    {lang === 'bn'
                      ? 'আপনার তথ্য ও ফ্লাইট রিকোয়েস্ট অ্যাডমিনের কাছে পাঠানো হবে এবং আপনার ইমেইলে কনফার্মেশন/ধন্যবাদ মেইল যাবে।'
                      : 'We will send your flight inquiry and contact details to the admin and email a thank-you summary to you.'}
                  </p>

                  <div className="flight-contact-grid">
                    <div>
                      <label>{lang === 'bn' ? 'আপনার নাম *' : 'Full Name *'}</label>
                      <input
                        type="text"
                        required
                        value={contact.name}
                        onChange={(e) => setContact({ ...contact, name: e.target.value })}
                        placeholder={lang === 'bn' ? 'পূর্ণ নাম লিখুন' : 'Enter your full name'}
                      />
                    </div>

                    <div>
                      <label>
                        {lang === 'bn' ? 'ফোন / হোয়াটসঅ্যাপ নম্বর *' : 'Phone / WhatsApp *'}
                      </label>
                      <input
                        type="tel"
                        required
                        value={contact.phone}
                        onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                        placeholder="+880 1XXX-XXXXXX"
                      />
                    </div>

                    <div>
                      <label>{lang === 'bn' ? 'ইমেইল ঠিকানা *' : 'Email Address *'}</label>
                      <input
                        type="email"
                        required
                        value={contact.email}
                        onChange={(e) => setContact({ ...contact, email: e.target.value })}
                        placeholder="you@example.com"
                      />
                    </div>

                    <div>
                      <label>
                        {lang === 'bn' ? 'অতিরিক্ত নোট (ঐচ্ছিক)' : 'Special Notes (Optional)'}
                      </label>
                      <input
                        type="text"
                        value={contact.notes}
                        onChange={(e) => setContact({ ...contact, notes: e.target.value })}
                        placeholder={
                          lang === 'bn'
                            ? 'পছন্দের এয়ারলাইন বা ভ্রমণ তথ্য'
                            : 'Preferred airline or travel note'
                        }
                      />
                    </div>
                  </div>

                  <div className="flight-contact-actions">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flight-submit-btn"
                    >
                      {submitting
                        ? lang === 'bn'
                          ? 'পাঠানো হচ্ছে...'
                          : 'Sending...'
                        : lang === 'bn'
                        ? 'ইমেইল পাঠান ও কনফার্ম করুন ✓'
                        : 'Send Flight Details & Thank-You Mail ✓'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .flight-results-layout {
          display: grid;
          grid-template-columns: 270px 1fr;
          gap: 18px;
          margin: 14px 0 20px;
          align-items: start;
        }
        .flight-filters-sidebar {
          background: linear-gradient(160deg, #ffffff, #f7faff);
          border: 1px solid #dce6f4;
          border-radius: 16px;
          padding: 18px;
          box-shadow: 0 12px 28px rgba(19, 46, 91, 0.07);
        }
        .filters-top-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 13px;
          border-bottom: 1px solid #e3eaf4;
        }
        .filters-top-bar h3 {
          margin: 0;
          font-size: 1rem;
          font-weight: 800;
          color: #0f172a;
        }
        .filters-reset-btn {
          background: #eff5ff;
          border: 1px solid #d8e6ff;
          border-radius: 8px;
          color: #1d5ce6;
          font-size: 0.78rem;
          font-weight: 700;
          padding: 6px 10px;
          cursor: pointer;
          transition: background .16s ease, border-color .16s ease;
        }
        .filters-reset-btn:hover {
          background: #e2edff;
          border-color: #b8d0ff;
        }
        .filter-group {
          padding: 14px 0;
          border-bottom: 1px solid #e2e8f0;
        }
        .filter-group-last {
          border-bottom: none;
          padding-bottom: 4px;
        }
        .filter-group h4 {
          margin: 0 0 10px;
          font-size: 0.88rem;
          font-weight: 700;
          color: #203553;
        }
        .filter-sub-caption {
          font-size: 0.78rem;
          color: #475569;
          margin-bottom: 8px;
        }
        .filter-check-list {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }
        .filter-checkbox-row {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 7px 8px;
          border: 1px solid transparent;
          border-radius: 9px;
          background: transparent;
          font-size: 0.84rem;
          color: #33445f;
          cursor: pointer;
          margin: 0;
          transition: background .16s ease, border-color .16s ease, color .16s ease;
        }
        .filter-checkbox-row:hover {
          border-color: #e0e9f7;
          background: #ffffff;
        }
        .filter-checkbox-row:has(input:checked) {
          border-color: #c9dcff;
          background: #eef5ff;
          color: #1749bd;
        }
        .filter-checkbox-row input {
          width: 16px;
          height: 16px;
          flex: 0 0 auto;
          margin: 0;
          accent-color: #1d5ce6;
        }
        .airline-badge-mini {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 18px;
          border-radius: 6px;
          background: #eaf1ff;
          color: #1d4ed8;
          font-size: 0.68rem;
          font-weight: 800;
        }
        .filter-more-link {
          margin-top: 8px;
          background: none;
          border: none;
          color: #2563eb;
          font-size: 0.82rem;
          font-weight: 700;
          padding: 0;
          cursor: pointer;
          float: right;
        }
        .dual-range-wrap {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin: 8px 0;
        }
        .dual-range-wrap input[type='range'] {
          width: 100%;
          accent-color: #2563eb;
          cursor: pointer;
        }
        .price-range-labels {
          display: flex;
          justify-content: space-between;
          gap: 8px;
          font-size: 0.76rem;
        }
        .price-range-labels span {
          display: block;
          color: #64748b;
        }
        .price-range-labels strong {
          color: #0f172a;
          font-weight: 700;
        }
        .text-right {
          text-align: right;
        }
        .slot-grid-4 {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          overflow: hidden;
          background: #ffffff;
        }
        .slot-chip {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          padding: 8px 4px;
          border: none;
          border-right: 1px solid #e2e8f0;
          background: #ffffff;
          color: #334155;
          font-size: 0.72rem;
          font-weight: 600;
          cursor: pointer;
        }
        .slot-chip:last-child {
          border-right: none;
        }
        .slot-chip.is-active {
          background: #eff6ff;
          color: #1d4ed8;
          font-weight: 700;
        }
        .slot-ico {
          font-size: 0.9rem;
        }

        .flight-cards-column {
          min-width: 0;
        }
        .flight-results-toolbar {
          margin-bottom: 10px;
          font-size: 0.92rem;
          color: #0f172a;
        }
        .flight-cards-stack {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .flight-item-card {
          background: #ffffff;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          padding: 14px 16px;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .flight-item-card.is-selected {
          border-color: #1d5ce6;
          background: linear-gradient(135deg, #f4f8ff, #ffffff 75%);
          box-shadow: 0 8px 22px rgba(29, 92, 230, 0.11);
        }
        .flight-item-main {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 14px;
        }
        .flight-item-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 3px;
        }
        .flight-item-title-row strong {
          font-size: 0.94rem;
          color: #0f172a;
        }
        .flight-stop-badge {
          font-size: 0.72rem;
          font-weight: 700;
          color: #1d4ed8;
          background: #dbeafe;
          padding: 2px 8px;
          border-radius: 999px;
        }
        .flight-route-line {
          font-size: 0.8rem;
          color: #475569;
          margin-bottom: 6px;
        }
        .flight-times-pill {
          display: inline-flex;
          flex-wrap: wrap;
          gap: 12px;
          font-size: 0.78rem;
          color: #0f172a;
          background: #f1f5f9;
          padding: 5px 10px;
          border-radius: 8px;
        }
        .per-flight-controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
          margin-top: 10px;
        }
        .per-flight-seat-label {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          margin: 0;
          font-size: 0.8rem;
          font-weight: 800;
          color: #334967;
        }
        .per-flight-seat-label span { white-space:nowrap; }
        .per-flight-seat-label select {
          min-width: 170px;
          min-height: 38px;
          padding: 7px 34px 7px 11px;
          border: 1px solid #c8d7ed;
          border-radius: 9px;
          background: linear-gradient(180deg, #ffffff, #f7faff);
          box-shadow: 0 2px 4px rgba(15, 35, 75, .04);
          font-size: 0.82rem;
          font-weight: 800;
          color: #18375f;
          cursor: pointer;
          transition: border-color .16s ease, box-shadow .16s ease;
        }
        .per-flight-seat-label select:hover {
          border-color:#8eb2ed;
        }
        .per-flight-seat-label select:focus-visible {
          outline:none;
          border-color:#1d5ce6;
          box-shadow:0 0 0 3px rgba(29,92,230,.14);
        }
        .flight-details-btn {
          padding: 5px 10px;
          border: 1px solid #93c5fd;
          border-radius: 6px;
          background: #eff6ff;
          color: #1d4ed8;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
        }
        .flight-item-price {
          text-align: right;
          white-space: nowrap;
        }
        .flight-item-price strong {
          display: block;
          font-size: 1.04rem;
          font-weight: 800;
          color: #1d5ce6;
        }
        .flight-item-price span {
          font-size: 0.75rem;
          color: #64748b;
        }
        .flight-details-drawer {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px dashed #cbd5e1;
        }
        .details-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
          font-size: 0.8rem;
        }
        .details-grid small {
          display: block;
          color: #64748b;
          font-size: 0.72rem;
        }
        .details-grid strong {
          color: #0f172a;
        }
        .no-flights-box {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 24px;
          text-align: center;
        }

        .flight-summary-strip {
          display:flex;
          align-items:center;
          gap:12px;
          padding:13px 16px;
          border:1px solid #c7dcff;
          border-left:4px solid #1d5ce6;
          border-radius:13px;
          background:linear-gradient(105deg,#eaf2ff,#f7faff 72%,#eef8ff);
          color:#25446e;
          box-shadow:0 7px 18px rgba(29,92,230,.07);
        }
        .flight-summary-icon {
          display:grid;
          width:38px;
          height:38px;
          flex:0 0 auto;
          place-items:center;
          border-radius:11px;
          background:#d8e8ff;
          color:#1d5ce6;
          font-size:1.15rem;
        }
        .flight-summary-copy { display:grid; gap:3px; min-width:0; }
        .flight-summary-copy strong { color:#163d7b; font-size:.91rem; }
        .flight-summary-copy span { color:#425d82; font-size:.83rem; line-height:1.45; }
        .flight-summary-travelers {
          flex:0 0 auto;
          margin-left:auto;
          padding:7px 10px;
          border:1px solid #d7e5fa;
          border-radius:999px;
          background:rgba(255,255,255,.8);
          color:#28518c;
          font-size:.78rem;
          font-weight:800;
          white-space:nowrap;
        }

        @media (max-width: 860px) {
          .flight-results-layout {
            grid-template-columns: 1fr;
          }
          .details-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 560px) {
          .flight-summary-strip { align-items:flex-start; gap:9px; padding:11px; }
          .flight-summary-icon { width:32px; height:32px; }
          .flight-summary-copy span { font-size:.78rem; }
          .flight-summary-travelers { margin-left:0; align-self:center; padding:5px 7px; font-size:.72rem; }
          .flight-item-main { flex-direction:column-reverse; gap:9px; }
          .flight-item-price { display:flex; align-items:baseline; justify-content:space-between; gap:10px; width:100%; text-align:left; }
          .flight-item-price span { white-space:normal; text-align:right; }
          .flight-item-card { padding:12px; }
          .per-flight-seat-label { align-items:flex-start; flex-direction:column; }
          .per-flight-seat-label select { min-width:0; width:100%; }
          .per-flight-controls { align-items:stretch; }
          .flight-details-btn { min-height:38px; }
        }
      `}</style>
    </section>
  );
}
