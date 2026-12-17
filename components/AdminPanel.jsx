'use client';

import { useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { useSiteConfig } from '@/lib/SiteConfigContext';
import AdminInquiriesDashboard from '@/components/AdminInquiriesDashboard';

const ADMIN_NAV = [
  { id: 'overview', icon: '📊', labelBn: 'ড্যাশবোর্ড ওভারভিউ', labelEn: 'Overview' },
  { id: 'flights', icon: '✈️', labelBn: 'ফ্লাইট বুকিং', labelEn: 'Flight Bookings' },
  { id: 'umrah-inquiries', icon: '🕋', labelBn: 'ওমরাহ বুকিং', labelEn: 'Umrah Bookings' },
  { id: 'packages', icon: '🕋', labelBn: 'ওমরাহ প্যাকেজ', labelEn: 'Umrah Packages' },
  { id: 'steps', icon: '🧩', labelBn: 'বিল্ডার ধাপ ও অপশন', labelEn: 'Builder Steps' },
  { id: 'header', icon: '🧭', labelBn: 'হেডার ও মেনু', labelEn: 'Header & Menu' },
  { id: 'videos', icon: '🎬', labelBn: 'ভিডিও ফুটেজ', labelEn: 'Video Footage' },
  { id: 'footer', icon: '🦶', labelBn: 'ফুটার ও মেনু', labelEn: 'Footer & Menu' },
];

const FOOTER_COLUMNS = [
  { key: 'companyLinks', labelBn: 'কোম্পানি (Company)', labelEn: 'Company' },
  { key: 'usefulLinks', labelBn: 'দরকারী লিংক (Useful Links)', labelEn: 'Useful Links' },
  { key: 'helpLinks', labelBn: 'সহায়তা (Help)', labelEn: 'Help' },
];

function cleanStepTitle(title) {
  return String(title || '').replace(/^\s*[0-9০-৯]+[.)।]?\s*/, '');
}

function getOptionDayCount(option) {
  const configured = Number(option?.days);
  if (Number.isInteger(configured) && configured > 0) return Math.min(365, configured);
  const labels = `${option?.labelEn || ''} ${option?.labelBn || ''}`.replace(
    /[০-৯]/g,
    (digit) => '০১২৩৪৫৬৭৮৯'.indexOf(digit)
  );
  const labelDays = Number(labels.match(/\d{1,3}/)?.[0]);
  if (labelDays > 0) return Math.min(365, labelDays);
  const idDays = String(option?.id || '').match(/(?:^|[-_])(\d{1,3})d(?:ays?)?(?:$|[-_])/i);
  return idDays ? Math.min(365, Number(idDays[1])) : '';
}

const EMPTY_PACKAGE_FORM = {
  bannerTheme: 'emerald',
  isFeatured: false,
  badgeBn: 'জনপ্রিয়',
  badgeEn: 'Popular',
  bannerNoteBn: 'মক্কা ও মদিনা পূর্ণাঙ্গ সফর',
  bannerNoteEn: 'Complete Makkah & Madinah Journey',
  categoryLabelBn: 'ওমরাহ প্যাকেজ',
  categoryLabelEn: 'Umrah Package',
  durationBn: '৭ রাত / ৮ দিন',
  durationEn: '7 Nights / 8 Days',
  titleBn: '',
  titleEn: '',
  subtitleBn: '',
  subtitleEn: '',
  makkahHotelBn: '',
  makkahHotelEn: '',
  madinahHotelBn: '',
  madinahHotelEn: '',
  price: 145000,
  priceLabelBn: 'প্যাকেজ মূল্য (জনপ্রতি)',
  priceLabelEn: 'Starting per person',
  ctaBn: 'বুকিং করুন →',
  ctaEn: 'Book Now →',
  ctaHref: '#builder',
  highlightsBn: '',
  highlightsEn: '',
};

export default function AdminPanel() {
  const { lang } = useLanguage();
  const {
    config,
    saveError,
    updateHeaderContent,
    addHeaderMenuItem,
    updateHeaderMenuItem,
    deleteHeaderMenuItem,
    moveHeaderMenuItem,
    updateFooterContent,
    addFooterColumnLink,
    updateFooterColumnLink,
    deleteFooterColumnLink,
    addUmrahPackage,
    updateUmrahPackage,
    deleteUmrahPackage,
    moveUmrahPackage,
    addBuilderStep,
    updateBuilderStep,
    deleteBuilderStep,
    moveBuilderStep,
    setBuilderStepOrder,
    addStepOption,
    updateStepOption,
    deleteStepOption,
    addVideo,
    updateVideo,
    deleteVideo,
    moveVideo,
  } = useSiteConfig();

  const [activeTab, setActiveTab] = useState('packages');
  const [selectedStepId, setSelectedStepId] = useState(config.builderSteps[0]?.id || '');

  // Umrah Package States
  const [newPkg, setNewPkg] = useState(EMPTY_PACKAGE_FORM);
  const [editingPkgId, setEditingPkgId] = useState(null);
  const [editPkgForm, setEditPkgForm] = useState(EMPTY_PACKAGE_FORM);

  // Builder Step States
  const [newStep, setNewStep] = useState({
    titleBn: '',
    titleEn: '',
    key: '',
    isRequired: true,
    isOneTime: false,
  });
  const [editingStepId, setEditingStepId] = useState(null);
  const [editStepForm, setEditStepForm] = useState({ titleBn: '', titleEn: '' });

  // Builder Option States
  const [newOption, setNewOption] = useState({
    labelBn: '',
    labelEn: '',
    descBn: '',
    descEn: '',
    price: 0,
    days: '',
    groupKey: '',
  });
  const [editingOptId, setEditingOptId] = useState(null);
  const [editOptForm, setEditOptForm] = useState({
    labelBn: '',
    labelEn: '',
    descBn: '',
    descEn: '',
    price: 0,
    days: '',
    groupKey: '',
  });

  // Header Menu States
  const [newHeaderMenu, setNewHeaderMenu] = useState({ labelBn: '', labelEn: '', href: '#' });
  const [editingHeaderMenuId, setEditingHeaderMenuId] = useState(null);
  const [editHeaderMenuForm, setEditHeaderMenuForm] = useState({
    labelBn: '',
    labelEn: '',
    href: '',
  });

  // Footer Column Link States
  const [activeFooterCol, setActiveFooterCol] = useState('companyLinks');
  const [newFooterLink, setNewFooterLink] = useState({ labelBn: '', labelEn: '', href: '#' });
  const [editingFooterLinkId, setEditingFooterLinkId] = useState(null);
  const [editFooterLinkForm, setEditFooterLinkForm] = useState({
    labelBn: '',
    labelEn: '',
    href: '',
  });

  // Video States
  const [newVideo, setNewVideo] = useState({ title: '', url: '' });
  const [editingVideoId, setEditingVideoId] = useState(null);
  const [editVideoForm, setEditVideoForm] = useState({ title: '', url: '' });

  const activeStep =
    config.builderSteps.find((s) => s.id === selectedStepId) || config.builderSteps[0] || null;
  const activeSelectionGroups = activeStep?.selectionGroups || [];
  const isDurationStep = activeStep?.key === 'duration' || activeStep?.id === 'step-duration';

  const handleCreatePackage = (e) => {
    e.preventDefault();
    if (!newPkg.titleBn.trim() && !newPkg.titleEn.trim()) return;
    addUmrahPackage({
      ...newPkg,
      titleBn: newPkg.titleBn.trim() || newPkg.titleEn.trim(),
      titleEn: newPkg.titleEn.trim() || newPkg.titleBn.trim(),
      price: Number(newPkg.price) || 0,
    });
    setNewPkg(EMPTY_PACKAGE_FORM);
  };

  const startEditPackage = (pkg) => {
    setEditingPkgId(pkg.id);
    setEditPkgForm({
      bannerTheme: pkg.bannerTheme || 'emerald',
      isFeatured: Boolean(pkg.isFeatured),
      badgeBn: pkg.badgeBn ?? '',
      badgeEn: pkg.badgeEn ?? '',
      bannerNoteBn: pkg.bannerNoteBn ?? 'মক্কা ও মদিনা পূর্ণাঙ্গ সফর',
      bannerNoteEn: pkg.bannerNoteEn ?? 'Complete Makkah & Madinah Journey',
      categoryLabelBn: pkg.categoryLabelBn ?? 'ওমরাহ প্যাকেজ',
      categoryLabelEn: pkg.categoryLabelEn ?? 'Umrah Package',
      durationBn: pkg.durationBn ?? '',
      durationEn: pkg.durationEn ?? '',
      titleBn: pkg.titleBn ?? '',
      titleEn: pkg.titleEn ?? '',
      subtitleBn: pkg.subtitleBn ?? pkg.makkahHotelBn ?? '',
      subtitleEn: pkg.subtitleEn ?? pkg.makkahHotelEn ?? '',
      makkahHotelBn: pkg.makkahHotelBn ?? '',
      makkahHotelEn: pkg.makkahHotelEn ?? '',
      madinahHotelBn: pkg.madinahHotelBn ?? '',
      madinahHotelEn: pkg.madinahHotelEn ?? '',
      price: pkg.price ?? 0,
      priceLabelBn: pkg.priceLabelBn ?? 'প্যাকেজ মূল্য (জনপ্রতি)',
      priceLabelEn: pkg.priceLabelEn ?? 'Starting per person',
      ctaBn: pkg.ctaBn ?? 'বুকিং করুন →',
      ctaEn: pkg.ctaEn ?? 'Book Now →',
      ctaHref: pkg.ctaHref ?? '#builder',
      highlightsBn: pkg.highlightsBn ?? '',
      highlightsEn: pkg.highlightsEn ?? '',
    });
  };

  const handleSavePackage = (pkgId) => {
    updateUmrahPackage(pkgId, {
      ...editPkgForm,
      price: Number(editPkgForm.price) || 0,
    });
    setEditingPkgId(null);
  };

  const handleCreateStep = (e) => {
    e.preventDefault();
    if (!newStep.titleBn.trim() && !newStep.titleEn.trim()) return;
    addBuilderStep({
      titleBn: newStep.titleBn.trim() || newStep.titleEn.trim(),
      titleEn: newStep.titleEn.trim() || newStep.titleBn.trim(),
      key: newStep.key.trim() || `custom_${Date.now()}`,
      isRequired: newStep.isRequired,
      isOneTime: newStep.isOneTime,
      options: [
        {
          id: `opt-${Date.now()}`,
          labelBn: 'ডিফল্ট অপশন',
          labelEn: 'Default Option',
          descBn: 'প্যাকেজে অন্তর্ভুক্ত',
          descEn: 'Included in package',
          price: 0,
        },
      ],
    });
    setNewStep({
      titleBn: '',
      titleEn: '',
      key: '',
      isRequired: true,
      isOneTime: false,
    });
  };

  const handleAddOption = (e) => {
    e.preventDefault();
    if (!activeStep) return;
    if (!newOption.labelBn.trim() && !newOption.labelEn.trim()) return;
    const optionDays = Number(newOption.days);
    if (isDurationStep && (!Number.isInteger(optionDays) || optionDays < 1 || optionDays > 365)) return;
    addStepOption(activeStep.id, {
      labelBn: newOption.labelBn.trim() || newOption.labelEn.trim(),
      labelEn: newOption.labelEn.trim() || newOption.labelBn.trim(),
      descBn: newOption.descBn.trim(),
      descEn: newOption.descEn.trim(),
      price: Number(newOption.price) || 0,
      ...(isDurationStep ? { days: optionDays } : {}),
      ...(activeSelectionGroups.length
        ? { groupKey: newOption.groupKey || activeSelectionGroups[0].key }
        : {}),
    });
    setNewOption({
      labelBn: '',
      labelEn: '',
      descBn: '',
      descEn: '',
      price: 0,
      days: '',
      groupKey: activeSelectionGroups[0]?.key || '',
    });
  };

  const handleAddHeaderMenu = (e) => {
    e.preventDefault();
    if (!newHeaderMenu.labelBn.trim() && !newHeaderMenu.labelEn.trim()) return;
    addHeaderMenuItem({
      labelBn: newHeaderMenu.labelBn.trim() || newHeaderMenu.labelEn.trim(),
      labelEn: newHeaderMenu.labelEn.trim() || newHeaderMenu.labelBn.trim(),
      href: newHeaderMenu.href.trim() || '#',
    });
    setNewHeaderMenu({ labelBn: '', labelEn: '', href: '#' });
  };

  const handleAddFooterLink = (e) => {
    e.preventDefault();
    if (!newFooterLink.labelBn.trim() && !newFooterLink.labelEn.trim()) return;
    addFooterColumnLink(activeFooterCol, {
      labelBn: newFooterLink.labelBn.trim() || newFooterLink.labelEn.trim(),
      labelEn: newFooterLink.labelEn.trim() || newFooterLink.labelBn.trim(),
      href: newFooterLink.href.trim() || '#',
    });
    setNewFooterLink({ labelBn: '', labelEn: '', href: '#' });
  };

  const handleAddVideo = (e) => {
    e.preventDefault();
    if (!newVideo.title.trim() || !newVideo.url.trim()) return;
    addVideo({ title: newVideo.title, url: newVideo.url });
    setNewVideo({ title: '', url: '' });
  };

  const startEditVideo = (video) => {
    setEditingVideoId(video.id);
    setEditVideoForm({ title: video.title || '', url: video.url || '' });
  };

  const packagesList = config.umrahPackages || [];
  const totalOptionsCount = config.builderSteps.reduce((acc, s) => acc + s.options.length, 0);

  return (
    <section id="admin-panel" className="section-spacer">
      <div className="container">
        <div className="admin-shell">
          {/* LEFT SIDEBAR MENU */}
          <aside className="admin-sidebar" aria-label="Admin Sidebar Menu">
            <div className="admin-sidebar-brand">
              <span className="planner-pill">ADMIN CONSOLE</span>
              <h3>{lang === 'bn' ? 'অ্যাডমিন মেনু' : 'Admin Menu'}</h3>
            </div>

            <nav className="admin-sidebar-nav">
              {ADMIN_NAV.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`admin-nav-btn ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <span aria-hidden="true">{item.icon}</span>
                  <span>{lang === 'bn' ? item.labelBn : item.labelEn}</span>
                </button>
              ))}
            </nav>
          </aside>

          {/* RIGHT MAIN ADMIN WORKSPACE */}
          <div className="admin-main-content">
            {saveError && (
              <div className="portal-error-box" role="alert">
                {saveError}
              </div>
            )}

            {activeTab === 'overview' && (
              <div>
                <h2>{lang === 'bn' ? 'ড্যাশবোর্ড ওভারভিউ' : 'Dashboard Overview'}</h2>
                <div className="admin-stats-grid">
                  <div className="admin-stat-card">
                    <strong>{packagesList.length}</strong>
                    <span>{lang === 'bn' ? 'মোট ওমরাহ প্যাকেজ' : 'Total Umrah Packages'}</span>
                  </div>
                  <div className="admin-stat-card">
                    <strong>{config.builderSteps.length}</strong>
                    <span>{lang === 'bn' ? 'মোট বিল্ডার ধাপ' : 'Total Builder Steps'}</span>
                  </div>
                  <div className="admin-stat-card">
                    <strong>{totalOptionsCount}</strong>
                    <span>{lang === 'bn' ? 'মোট প্যাকেজ অপশন' : 'Total Package Options'}</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'flights' && (
              <AdminInquiriesDashboard initialTab="flights" />
            )}

            {activeTab === 'umrah-inquiries' && (
              <AdminInquiriesDashboard initialTab="umrah" builderSteps={config.builderSteps} />
            )}

            {activeTab === 'packages' && (
              <div>
                <h2>
                  {lang === 'bn' ? 'ওমরাহ প্যাকেজ পরিচালনা' : 'Manage Umrah Packages'}
                </h2>
                <p className="admin-subtext">
                  {lang === 'bn'
                    ? 'প্যাকেজের ব্যানার, শিরোনাম, হোটেল, সুবিধাসমূহ, মূল্য ও বাটন — সব তথ্য এডিট করুন।'
                    : 'Edit every part of a package card: banner theme, titles, hotels, checklist features, price, and CTA.'}
                </p>

                {/* ADD NEW UMRAH PACKAGE */}
                <form onSubmit={handleCreatePackage} className="admin-card-box">
                  <h4>{lang === 'bn' ? '+ নতুন ওমরাহ প্যাকেজ যোগ করুন' : '+ Add New Umrah Package'}</h4>

                  <div className="admin-form-grid-4">
                    <input
                      type="text"
                      required
                      placeholder={lang === 'bn' ? 'প্যাকেজের নাম (বাংলা) *' : 'Title (Bangla) *'}
                      value={newPkg.titleBn}
                      onChange={(e) => setNewPkg({ ...newPkg, titleBn: e.target.value })}
                    />
                    <input
                      type="text"
                      required
                      placeholder={lang === 'bn' ? 'প্যাকেজের নাম (ইংরেজি) *' : 'Title (English) *'}
                      value={newPkg.titleEn}
                      onChange={(e) => setNewPkg({ ...newPkg, titleEn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'সাব-হেডিং (বাংলা)' : 'Subtitle (Bangla)'}
                      value={newPkg.subtitleBn}
                      onChange={(e) => setNewPkg({ ...newPkg, subtitleBn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'সাব-হেডিং (ইংরেজি)' : 'Subtitle (English)'}
                      value={newPkg.subtitleEn}
                      onChange={(e) => setNewPkg({ ...newPkg, subtitleEn: e.target.value })}
                    />

                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'মেয়াদ (বাংলা)' : 'Duration (Bangla)'}
                      value={newPkg.durationBn}
                      onChange={(e) => setNewPkg({ ...newPkg, durationBn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'মেয়াদ (ইংরেজি)' : 'Duration (English)'}
                      value={newPkg.durationEn}
                      onChange={(e) => setNewPkg({ ...newPkg, durationEn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'ব্যাজ (বাংলা)' : 'Badge (Bangla)'}
                      value={newPkg.badgeBn}
                      onChange={(e) => setNewPkg({ ...newPkg, badgeBn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'ব্যাজ (ইংরেজি)' : 'Badge (English)'}
                      value={newPkg.badgeEn}
                      onChange={(e) => setNewPkg({ ...newPkg, badgeEn: e.target.value })}
                    />

                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'ব্যানার নোট (বাংলা)' : 'Banner Note (BN)'}
                      value={newPkg.bannerNoteBn}
                      onChange={(e) => setNewPkg({ ...newPkg, bannerNoteBn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'ব্যানার নোট (ইংরেজি)' : 'Banner Note (EN)'}
                      value={newPkg.bannerNoteEn}
                      onChange={(e) => setNewPkg({ ...newPkg, bannerNoteEn: e.target.value })}
                    />
                    <select
                      value={newPkg.bannerTheme}
                      onChange={(e) => setNewPkg({ ...newPkg, bannerTheme: e.target.value })}
                    >
                      <option value="emerald">Emerald Theme (সবুজ)</option>
                      <option value="royal">Royal Blue Theme (নীল)</option>
                      <option value="gold">Gold VIP Theme (গোল্ড)</option>
                    </select>
                    <input
                      type="number"
                      required
                      placeholder={lang === 'bn' ? 'মূল্য (৳)' : 'Price (BDT)'}
                      value={newPkg.price}
                      onChange={(e) => setNewPkg({ ...newPkg, price: e.target.value })}
                    />

                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'মক্কা হোটেল (বাংলা)' : 'Makkah Hotel (BN)'}
                      value={newPkg.makkahHotelBn}
                      onChange={(e) => setNewPkg({ ...newPkg, makkahHotelBn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'মক্কা হোটেল (ইংরেজি)' : 'Makkah Hotel (EN)'}
                      value={newPkg.makkahHotelEn}
                      onChange={(e) => setNewPkg({ ...newPkg, makkahHotelEn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'মদিনা হোটেল (বাংলা)' : 'Madinah Hotel (BN)'}
                      value={newPkg.madinahHotelBn}
                      onChange={(e) => setNewPkg({ ...newPkg, madinahHotelBn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'মদিনা হোটেল (ইংরেজি)' : 'Madinah Hotel (EN)'}
                      value={newPkg.madinahHotelEn}
                      onChange={(e) => setNewPkg({ ...newPkg, madinahHotelEn: e.target.value })}
                    />

                    <input
                      type="text"
                      placeholder={
                        lang === 'bn'
                          ? 'সুবিধাসমূহ কমা দিয়ে লিখুন (বাংলা)'
                          : 'Highlights comma-separated (BN)'
                      }
                      value={newPkg.highlightsBn}
                      onChange={(e) => setNewPkg({ ...newPkg, highlightsBn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder={
                        lang === 'bn'
                          ? 'সুবিধাসমূহ কমা দিয়ে লিখুন (ইংরেজি)'
                          : 'Highlights comma-separated (EN)'
                      }
                      value={newPkg.highlightsEn}
                      onChange={(e) => setNewPkg({ ...newPkg, highlightsEn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'বাটন টেক্সট (বাংলা)' : 'CTA Text (BN)'}
                      value={newPkg.ctaBn}
                      onChange={(e) => setNewPkg({ ...newPkg, ctaBn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'বাটন লিংক (যেমন: #builder)' : 'CTA Link (#builder)'}
                      value={newPkg.ctaHref}
                      onChange={(e) => setNewPkg({ ...newPkg, ctaHref: e.target.value })}
                    />
                  </div>

                  <div className="admin-row-actions" style={{ marginTop: '12px' }}>
                    <label className="admin-checkbox-label">
                      <input
                        type="checkbox"
                        checked={Boolean(newPkg.isFeatured)}
                        onChange={(e) => setNewPkg({ ...newPkg, isFeatured: e.target.checked })}
                      />
                      <span>
                        {lang === 'bn'
                          ? 'ফিচার্ড / হাইলাইটেড কার্ড হিসেবে দেখান'
                          : 'Highlight as Featured Card'}
                      </span>
                    </label>

                    <button type="submit" className="btn-next">
                      {lang === 'bn' ? 'প্যাকেজ যুক্ত করুন' : 'Add Package'}
                    </button>
                  </div>
                </form>

                {/* EXISTING UMRAH PACKAGES LIST WITH FULL EDIT FORM */}
                <div className="admin-options-list">
                  {packagesList.map((pkg, idx) => {
                    const isEditing = editingPkgId === pkg.id;
                    return (
                      <div key={pkg.id} className="admin-option-row">
                        {isEditing ? (
                          <div className="admin-inline-edit">
                            <div className="admin-form-grid-4">
                              <div className="admin-field-group">
                                <label>Title (Bangla)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.titleBn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, titleBn: e.target.value })
                                  }
                                />
                              </div>
                              <div className="admin-field-group">
                                <label>Title (English)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.titleEn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, titleEn: e.target.value })
                                  }
                                />
                              </div>
                              <div className="admin-field-group">
                                <label>Subtitle (Bangla)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.subtitleBn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, subtitleBn: e.target.value })
                                  }
                                />
                              </div>
                              <div className="admin-field-group">
                                <label>Subtitle (English)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.subtitleEn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, subtitleEn: e.target.value })
                                  }
                                />
                              </div>

                              <div className="admin-field-group">
                                <label>Duration (Bangla)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.durationBn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, durationBn: e.target.value })
                                  }
                                />
                              </div>
                              <div className="admin-field-group">
                                <label>Duration (English)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.durationEn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, durationEn: e.target.value })
                                  }
                                />
                              </div>
                              <div className="admin-field-group">
                                <label>Badge (Bangla)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.badgeBn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, badgeBn: e.target.value })
                                  }
                                />
                              </div>
                              <div className="admin-field-group">
                                <label>Badge (English)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.badgeEn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, badgeEn: e.target.value })
                                  }
                                />
                              </div>

                              <div className="admin-field-group">
                                <label>Banner Note (Bangla)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.bannerNoteBn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, bannerNoteBn: e.target.value })
                                  }
                                />
                              </div>
                              <div className="admin-field-group">
                                <label>Banner Note (English)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.bannerNoteEn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, bannerNoteEn: e.target.value })
                                  }
                                />
                              </div>
                              <div className="admin-field-group">
                                <label>Banner Theme</label>
                                <select
                                  value={editPkgForm.bannerTheme}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, bannerTheme: e.target.value })
                                  }
                                >
                                  <option value="emerald">Emerald Theme (সবুজ)</option>
                                  <option value="royal">Royal Blue Theme (নীল)</option>
                                  <option value="gold">Gold VIP Theme (গোল্ড)</option>
                                </select>
                              </div>
                              <div className="admin-field-group">
                                <label>Price (BDT)</label>
                                <input
                                  type="number"
                                  value={editPkgForm.price}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, price: e.target.value })
                                  }
                                />
                              </div>

                              <div className="admin-field-group">
                                <label>Makkah Hotel (Bangla)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.makkahHotelBn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, makkahHotelBn: e.target.value })
                                  }
                                />
                              </div>
                              <div className="admin-field-group">
                                <label>Makkah Hotel (English)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.makkahHotelEn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, makkahHotelEn: e.target.value })
                                  }
                                />
                              </div>
                              <div className="admin-field-group">
                                <label>Madinah Hotel (Bangla)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.madinahHotelBn}
                                  onChange={(e) =>
                                    setEditPkgForm({
                                      ...editPkgForm,
                                      madinahHotelBn: e.target.value,
                                    })
                                  }
                                />
                              </div>
                              <div className="admin-field-group">
                                <label>Madinah Hotel (English)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.madinahHotelEn}
                                  onChange={(e) =>
                                    setEditPkgForm({
                                      ...editPkgForm,
                                      madinahHotelEn: e.target.value,
                                    })
                                  }
                                />
                              </div>

                              <div className="admin-field-group">
                                <label>Highlights (Bangla — comma separated)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.highlightsBn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, highlightsBn: e.target.value })
                                  }
                                />
                              </div>
                              <div className="admin-field-group">
                                <label>Highlights (English — comma separated)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.highlightsEn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, highlightsEn: e.target.value })
                                  }
                                />
                              </div>
                              <div className="admin-field-group">
                                <label>Price Label (Bangla)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.priceLabelBn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, priceLabelBn: e.target.value })
                                  }
                                />
                              </div>
                              <div className="admin-field-group">
                                <label>Price Label (English)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.priceLabelEn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, priceLabelEn: e.target.value })
                                  }
                                />
                              </div>

                              <div className="admin-field-group">
                                <label>CTA Button (Bangla)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.ctaBn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, ctaBn: e.target.value })
                                  }
                                />
                              </div>
                              <div className="admin-field-group">
                                <label>CTA Button (English)</label>
                                <input
                                  type="text"
                                  value={editPkgForm.ctaEn}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, ctaEn: e.target.value })
                                  }
                                />
                              </div>
                              <div className="admin-field-group">
                                <label>CTA Link / Anchor</label>
                                <input
                                  type="text"
                                  value={editPkgForm.ctaHref}
                                  onChange={(e) =>
                                    setEditPkgForm({ ...editPkgForm, ctaHref: e.target.value })
                                  }
                                />
                              </div>
                              <div className="admin-field-group admin-checkbox-align">
                                <label className="admin-checkbox-label">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(editPkgForm.isFeatured)}
                                    onChange={(e) =>
                                      setEditPkgForm({
                                        ...editPkgForm,
                                        isFeatured: e.target.checked,
                                      })
                                    }
                                  />
                                  <span>
                                    {lang === 'bn' ? 'ফিচার্ড কার্ড' : 'Featured Card'}
                                  </span>
                                </label>
                              </div>
                            </div>

                            <div className="admin-row-actions">
                              <button
                                type="button"
                                className="admin-btn-save"
                                onClick={() => handleSavePackage(pkg.id)}
                              >
                                {lang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Changes'}
                              </button>
                              <button
                                type="button"
                                className="admin-btn-ghost"
                                onClick={() => setEditingPkgId(null)}
                              >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div>
                              <div className="admin-step-meta">
                                #{idx + 1} • {lang === 'bn' ? pkg.durationBn : pkg.durationEn} •{' '}
                                <b>৳{Number(pkg.price || 0).toLocaleString('en-US')}</b>
                                {pkg.isFeatured && ' • ★ Featured'}
                              </div>
                              <strong>{lang === 'bn' ? pkg.titleBn : pkg.titleEn}</strong>
                              <div className="admin-opt-sub">
                                {lang === 'bn' ? pkg.makkahHotelBn : pkg.makkahHotelEn}
                                {(pkg.madinahHotelBn || pkg.madinahHotelEn) &&
                                  ` • ${lang === 'bn' ? pkg.madinahHotelBn : pkg.madinahHotelEn}`}
                              </div>
                            </div>

                            <div className="admin-row-actions">
                              <button
                                type="button"
                                className="admin-btn-icon"
                                disabled={idx === 0}
                                onClick={() => moveUmrahPackage(pkg.id, 'up')}
                                title="Move Up"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                className="admin-btn-icon"
                                disabled={idx === packagesList.length - 1}
                                onClick={() => moveUmrahPackage(pkg.id, 'down')}
                                title="Move Down"
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                className="admin-btn-edit"
                                onClick={() => startEditPackage(pkg)}
                              >
                                {lang === 'bn' ? 'এডিট' : 'Edit'}
                              </button>
                              <button
                                type="button"
                                className="admin-btn-delete"
                                onClick={() => deleteUmrahPackage(pkg.id)}
                              >
                                {lang === 'bn' ? 'ডিলিট' : 'Delete'}
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'steps' && (
              <div>
                <h2>
                  {lang === 'bn'
                    ? 'ওমরাহ বিল্ডার ধাপ ও অপশন পরিচালনা'
                    : 'Manage Builder Steps & Options'}
                </h2>
                <p className="admin-subtext">
                  {lang === 'bn'
                    ? 'নতুন ধাপ যোগ করুন, বিদ্যমান ধাপ বা অপশন এডিট/ডিলিট করুন এবং মূল্য আপডেট করুন।'
                    : 'Add new steps, edit or delete existing steps and options, and update pricing.'}
                </p>

                <form onSubmit={handleCreateStep} className="admin-card-box">
                  <h4>{lang === 'bn' ? '+ নতুন ধাপ যোগ করুন' : '+ Add New Builder Step'}</h4>
                  <div className="admin-form-grid-4">
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'ধাপের শিরোনাম (বাংলা)' : 'Step Title (Bangla)'}
                      value={newStep.titleBn}
                      onChange={(e) => setNewStep({ ...newStep, titleBn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'ধাপের শিরোনাম (ইংরেজি)' : 'Step Title (English)'}
                      value={newStep.titleEn}
                      onChange={(e) => setNewStep({ ...newStep, titleEn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'কী (ঐচ্ছিক)' : 'Key (optional)'}
                      value={newStep.key}
                      onChange={(e) => setNewStep({ ...newStep, key: e.target.value })}
                    />
                    <label className="admin-checkbox-label">
                      <input
                        type="checkbox"
                        checked={newStep.isRequired}
                        onChange={(e) =>
                          setNewStep({ ...newStep, isRequired: e.target.checked })
                        }
                      />
                      {lang === 'bn' ? 'আবশ্যিক ধাপ' : 'Required step'}
                    </label>
                    <label className="admin-checkbox-label">
                      <input
                        type="checkbox"
                        checked={newStep.isOneTime}
                        onChange={(e) =>
                          setNewStep({ ...newStep, isOneTime: e.target.checked })
                        }
                      />
                      {lang === 'bn' ? 'এককালীন চার্জ' : 'One-time charge'}
                    </label>
                    <button type="submit" className="btn-next">
                      {lang === 'bn' ? 'ধাপ যুক্ত করুন' : 'Add Step'}
                    </button>
                  </div>
                </form>

                <div className="admin-steps-split">
                  <div className="admin-step-list">
                    {config.builderSteps.map((st, index) => {
                      const isSelected = activeStep?.id === st.id;
                      const isEditing = editingStepId === st.id;
                      return (
                        <div
                          key={st.id}
                          className={`admin-step-item ${isSelected ? 'is-active' : ''}`}
                          onClick={() => setSelectedStepId(st.id)}
                        >
                          {isEditing ? (
                            <div className="admin-inline-edit" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="text"
                                value={editStepForm.titleBn}
                                onChange={(e) =>
                                  setEditStepForm({ ...editStepForm, titleBn: e.target.value })
                                }
                                placeholder="Bangla title"
                              />
                              <input
                                type="text"
                                value={editStepForm.titleEn}
                                onChange={(e) =>
                                  setEditStepForm({ ...editStepForm, titleEn: e.target.value })
                                }
                                placeholder="English title"
                              />
                              <div className="admin-row-actions">
                                <button
                                  type="button"
                                  className="admin-btn-save"
                                  onClick={() => {
                                    updateBuilderStep(st.id, editStepForm);
                                    setEditingStepId(null);
                                  }}
                                >
                                  {lang === 'bn' ? 'সংরক্ষণ' : 'Save'}
                                </button>
                                <button
                                  type="button"
                                  className="admin-btn-ghost"
                                  onClick={() => setEditingStepId(null)}
                                >
                                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div>
                                <div className="admin-step-meta">
                                  #{index + 1} • {st.options.length}{' '}
                                  {lang === 'bn' ? 'অপশন' : 'options'}
                                </div>
                                <strong>
                                  {cleanStepTitle(lang === 'bn' ? st.titleBn : st.titleEn)}
                                </strong>
                                <div
                                  className="admin-row-actions"
                                  style={{ marginTop: '8px', flexWrap: 'wrap' }}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <label className="admin-checkbox-label">
                                    <input
                                      type="checkbox"
                                      checked={st.isRequired !== false}
                                      onChange={(e) =>
                                        updateBuilderStep(st.id, {
                                          isRequired: e.target.checked,
                                        })
                                      }
                                    />
                                    {lang === 'bn' ? 'আবশ্যিক' : 'Required'}
                                  </label>
                                  <label className="admin-checkbox-label">
                                    <input
                                      type="checkbox"
                                      checked={
                                        st.isOneTime === undefined
                                          ? ['hotel', 'room', 'transport', 'ziyarah', 'guide'].includes(
                                              st.key
                                            )
                                          : Boolean(st.isOneTime)
                                      }
                                      onChange={(e) =>
                                        updateBuilderStep(st.id, {
                                          isOneTime: e.target.checked,
                                        })
                                      }
                                    />
                                    {lang === 'bn' ? 'এককালীন' : 'One-time'}
                                  </label>
                                </div>
                              </div>

                              <div className="admin-row-actions" onClick={(e) => e.stopPropagation()}>
                                <label>
                                  <span className="admin-step-meta">
                                    {lang === 'bn' ? 'ক্রম' : 'Order'}
                                  </span>
                                  <select
                                    aria-label={
                                      lang === 'bn'
                                        ? `${st.titleBn} ধাপের ক্রম`
                                        : `Order for ${st.titleEn}`
                                    }
                                    value={index + 1}
                                    onChange={(e) =>
                                      setBuilderStepOrder(st.id, Number(e.target.value))
                                    }
                                    style={{
                                      display: 'block',
                                      minWidth: '64px',
                                      padding: '6px',
                                      border: '1px solid #cbd5e1',
                                      borderRadius: '8px',
                                      background: '#fff',
                                    }}
                                  >
                                    {config.builderSteps.map((_, orderIndex) => (
                                      <option key={orderIndex} value={orderIndex + 1}>
                                        {orderIndex + 1}
                                      </option>
                                    ))}
                                  </select>
                                </label>
                                <button
                                  type="button"
                                  className="admin-btn-icon"
                                  disabled={index === 0}
                                  onClick={() => moveBuilderStep(st.id, 'up')}
                                  title="Move Up"
                                >
                                  ↑
                                </button>
                                <button
                                  type="button"
                                  className="admin-btn-icon"
                                  disabled={index === config.builderSteps.length - 1}
                                  onClick={() => moveBuilderStep(st.id, 'down')}
                                  title="Move Down"
                                >
                                  ↓
                                </button>
                                <button
                                  type="button"
                                  className="admin-btn-edit"
                                  onClick={() => {
                                    setEditingStepId(st.id);
                                    setEditStepForm({ titleBn: st.titleBn, titleEn: st.titleEn });
                                  }}
                                >
                                  {lang === 'bn' ? 'এডিট' : 'Edit'}
                                </button>
                                <button
                                  type="button"
                                  className="admin-btn-delete"
                                  onClick={() => {
                                    deleteBuilderStep(st.id);
                                    if (selectedStepId === st.id) setSelectedStepId('');
                                  }}
                                >
                                  {lang === 'bn' ? 'ডিলিট' : 'Delete'}
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {activeStep && (
                    <div className="admin-card-box">
                      <h4>
                        {lang === 'bn'
                          ? `অপশনসমূহ: ${activeStep.titleBn}`
                          : `Options for: ${activeStep.titleEn}`}
                      </h4>

                      <form onSubmit={handleAddOption} className="admin-opt-add-form">
                        {activeSelectionGroups.length > 0 && (
                          <select
                            value={newOption.groupKey || activeSelectionGroups[0].key}
                            onChange={(e) =>
                              setNewOption({ ...newOption, groupKey: e.target.value })
                            }
                          >
                            {activeSelectionGroups.map((group) => (
                              <option key={group.key} value={group.key}>
                                {lang === 'bn' ? group.titleBn : group.titleEn}
                              </option>
                            ))}
                          </select>
                        )}
                        <input
                          type="text"
                          placeholder={lang === 'bn' ? 'অপশন নাম (বাংলা)' : 'Option Label (BN)'}
                          value={newOption.labelBn}
                          onChange={(e) => setNewOption({ ...newOption, labelBn: e.target.value })}
                        />
                        <input
                          type="text"
                          placeholder={lang === 'bn' ? 'অপশন নাম (ইংরেজি)' : 'Option Label (EN)'}
                          value={newOption.labelEn}
                          onChange={(e) => setNewOption({ ...newOption, labelEn: e.target.value })}
                        />
                        <input
                          type="text"
                          placeholder={lang === 'bn' ? 'বিবরণ (বাংলা)' : 'Description (BN)'}
                          value={newOption.descBn}
                          onChange={(e) => setNewOption({ ...newOption, descBn: e.target.value })}
                        />
                        <input
                          type="number"
                          placeholder={lang === 'bn' ? 'মূল্য (৳)' : 'Price (BDT)'}
                          value={newOption.price}
                          onChange={(e) => setNewOption({ ...newOption, price: e.target.value })}
                        />
                        {isDurationStep && (
                          <label className="admin-duration-days-field">
                            {lang === 'bn' ? 'প্যাকেজে দিনের সংখ্যা *' : 'Package length in days *'}
                            <input
                              type="number"
                              min="1"
                              max="365"
                              step="1"
                              required
                              placeholder={lang === 'bn' ? 'যেমন: ৩০' : 'Example: 30'}
                              value={newOption.days}
                              onChange={(e) => setNewOption({ ...newOption, days: e.target.value })}
                            />
                          </label>
                        )}
                        <button type="submit" className="btn-next">
                          {lang === 'bn' ? '+ অপশন যোগ করুন' : '+ Add Option'}
                        </button>
                      </form>

                      <div className="admin-options-list">
                        {activeStep.options.map((opt) => {
                          const isOptEditing = editingOptId === opt.id;
                          return (
                            <div key={opt.id} className="admin-option-row">
                              {isOptEditing ? (
                                <div className="admin-inline-edit">
                                  {activeSelectionGroups.length > 0 && (
                                    <select
                                      value={editOptForm.groupKey || activeSelectionGroups[0].key}
                                      onChange={(e) =>
                                        setEditOptForm({
                                          ...editOptForm,
                                          groupKey: e.target.value,
                                        })
                                      }
                                    >
                                      {activeSelectionGroups.map((group) => (
                                        <option key={group.key} value={group.key}>
                                          {lang === 'bn' ? group.titleBn : group.titleEn}
                                        </option>
                                      ))}
                                    </select>
                                  )}
                                  <input
                                    type="text"
                                    value={editOptForm.labelBn}
                                    onChange={(e) =>
                                      setEditOptForm({ ...editOptForm, labelBn: e.target.value })
                                    }
                                    placeholder="Label BN"
                                  />
                                  <input
                                    type="text"
                                    value={editOptForm.labelEn}
                                    onChange={(e) =>
                                      setEditOptForm({ ...editOptForm, labelEn: e.target.value })
                                    }
                                    placeholder="Label EN"
                                  />
                                  <input
                                    type="text"
                                    value={editOptForm.descBn}
                                    onChange={(e) =>
                                      setEditOptForm({ ...editOptForm, descBn: e.target.value })
                                    }
                                    placeholder="Desc BN"
                                  />
                                  <input
                                    type="number"
                                    value={editOptForm.price}
                                    onChange={(e) =>
                                      setEditOptForm({ ...editOptForm, price: e.target.value })
                                    }
                                    placeholder="Price"
                                  />
                                  {isDurationStep && (
                                    <label className="admin-duration-days-field">
                                      {lang === 'bn' ? 'প্যাকেজে দিনের সংখ্যা *' : 'Package length in days *'}
                                      <input
                                        type="number"
                                        min="1"
                                        max="365"
                                        step="1"
                                        required
                                        value={editOptForm.days}
                                        onChange={(e) => setEditOptForm({ ...editOptForm, days: e.target.value })}
                                      />
                                    </label>
                                  )}
                                  <div className="admin-row-actions">
                                    <button
                                      type="button"
                                      className="admin-btn-save"
                                      disabled={isDurationStep && (!Number.isInteger(Number(editOptForm.days)) || Number(editOptForm.days) < 1 || Number(editOptForm.days) > 365)}
                                      onClick={() => {
                                        updateStepOption(activeStep.id, opt.id, {
                                          ...editOptForm,
                                          ...(isDurationStep ? { days: Number(editOptForm.days) } : {}),
                                        });
                                        setEditingOptId(null);
                                      }}
                                    >
                                      {lang === 'bn' ? 'সংরক্ষণ' : 'Save'}
                                    </button>
                                    <button
                                      type="button"
                                      className="admin-btn-ghost"
                                      onClick={() => setEditingOptId(null)}
                                    >
                                      {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div>
                                    <strong>{lang === 'bn' ? opt.labelBn : opt.labelEn}</strong>
                                    <div className="admin-opt-sub">
                                      {activeSelectionGroups.length > 0 &&
                                        `${
                                          activeSelectionGroups.find(
                                            (group) => group.key === opt.groupKey
                                          )?.[lang === 'bn' ? 'titleBn' : 'titleEn'] || ''
                                        } • `}
                                      {lang === 'bn' ? opt.descBn : opt.descEn} •{' '}
                                      <b>৳{Number(opt.price || 0).toLocaleString('en-US')}</b>
                                      {isDurationStep && <> • <b>{getOptionDayCount(opt)} {lang === 'bn' ? 'দিন' : 'days'}</b></>}
                                    </div>
                                  </div>
                                  <div className="admin-row-actions">
                                    <button
                                      type="button"
                                      className="admin-btn-edit"
                                      onClick={() => {
                                        setEditingOptId(opt.id);
                                        setEditOptForm({
                                          labelBn: opt.labelBn,
                                          labelEn: opt.labelEn,
                                          descBn: opt.descBn || '',
                                          descEn: opt.descEn || '',
                                          price: opt.price || 0,
                                          days: getOptionDayCount(opt),
                                          groupKey: opt.groupKey || activeSelectionGroups[0]?.key || '',
                                        });
                                      }}
                                    >
                                      {lang === 'bn' ? 'এডিট' : 'Edit'}
                                    </button>
                                    <button
                                      type="button"
                                      className="admin-btn-delete"
                                      onClick={() => deleteStepOption(activeStep.id, opt.id)}
                                    >
                                      {lang === 'bn' ? 'ডিলিট' : 'Delete'}
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'header' && (
              <div>
                <h2>{lang === 'bn' ? 'হেডার কন্টেন্ট ও মেনু আইটেম' : 'Header Content & Menu Items'}</h2>

                <div className="admin-card-box">
                  <h4>{lang === 'bn' ? 'হেডার টেক্সট ও বাটন' : 'Header Brand & CTA'}</h4>
                  <div className="admin-form-grid-4">
                    <input
                      type="text"
                      placeholder="Brand Name (Bangla)"
                      value={config.header.brandBn}
                      onChange={(e) => updateHeaderContent({ brandBn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Brand Name (English)"
                      value={config.header.brandEn}
                      onChange={(e) => updateHeaderContent({ brandEn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="CTA Button (Bangla)"
                      value={config.header.ctaBn}
                      onChange={(e) => updateHeaderContent({ ctaBn: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="CTA Button (English)"
                      value={config.header.ctaEn}
                      onChange={(e) => updateHeaderContent({ ctaEn: e.target.value })}
                    />
                  </div>
                </div>

                <div className="admin-card-box">
                  <h4>{lang === 'bn' ? 'হেডার মেনু আইটেমসমূহ' : 'Header Navigation Menu'}</h4>
                  <form onSubmit={handleAddHeaderMenu} className="admin-form-grid-4">
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'মেনু নাম (বাংলা)' : 'Menu Label (Bangla)'}
                      value={newHeaderMenu.labelBn}
                      onChange={(e) =>
                        setNewHeaderMenu({ ...newHeaderMenu, labelBn: e.target.value })
                      }
                    />
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'মেনু নাম (ইংরেজি)' : 'Menu Label (English)'}
                      value={newHeaderMenu.labelEn}
                      onChange={(e) =>
                        setNewHeaderMenu({ ...newHeaderMenu, labelEn: e.target.value })
                      }
                    />
                    <input
                      type="text"
                      placeholder="Link / Href (e.g. #builder)"
                      value={newHeaderMenu.href}
                      onChange={(e) => setNewHeaderMenu({ ...newHeaderMenu, href: e.target.value })}
                    />
                    <button type="submit" className="btn-next">
                      {lang === 'bn' ? '+ মেনু যোগ করুন' : '+ Add Menu Item'}
                    </button>
                  </form>

                  <div className="admin-options-list">
                    {config.header.menuItems.map((item, idx) => (
                      <div key={item.id} className="admin-option-row">
                        {editingHeaderMenuId === item.id ? (
                          <div className="admin-inline-edit">
                            <input
                              type="text"
                              value={editHeaderMenuForm.labelBn}
                              onChange={(e) =>
                                setEditHeaderMenuForm({
                                  ...editHeaderMenuForm,
                                  labelBn: e.target.value,
                                })
                              }
                            />
                            <input
                              type="text"
                              value={editHeaderMenuForm.labelEn}
                              onChange={(e) =>
                                setEditHeaderMenuForm({
                                  ...editHeaderMenuForm,
                                  labelEn: e.target.value,
                                })
                              }
                            />
                            <input
                              type="text"
                              value={editHeaderMenuForm.href}
                              onChange={(e) =>
                                setEditHeaderMenuForm({
                                  ...editHeaderMenuForm,
                                  href: e.target.value,
                                })
                              }
                            />
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                className="admin-btn-save"
                                onClick={() => {
                                  updateHeaderMenuItem(item.id, editHeaderMenuForm);
                                  setEditingHeaderMenuId(null);
                                }}
                              >
                                {lang === 'bn' ? 'সংরক্ষণ' : 'Save'}
                              </button>
                              <button
                                type="button"
                                className="admin-btn-ghost"
                                onClick={() => setEditingHeaderMenuId(null)}
                              >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div>
                              <strong>{lang === 'bn' ? item.labelBn : item.labelEn}</strong>
                              <div className="admin-opt-sub">{item.href}</div>
                            </div>
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                className="admin-btn-icon"
                                disabled={idx === 0}
                                onClick={() => moveHeaderMenuItem(item.id, 'up')}
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                className="admin-btn-icon"
                                disabled={idx === config.header.menuItems.length - 1}
                                onClick={() => moveHeaderMenuItem(item.id, 'down')}
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                className="admin-btn-edit"
                                onClick={() => {
                                  setEditingHeaderMenuId(item.id);
                                  setEditHeaderMenuForm({
                                    labelBn: item.labelBn,
                                    labelEn: item.labelEn,
                                    href: item.href,
                                  });
                                }}
                              >
                                {lang === 'bn' ? 'এডিট' : 'Edit'}
                              </button>
                              <button
                                type="button"
                                className="admin-btn-delete"
                                onClick={() => deleteHeaderMenuItem(item.id)}
                              >
                                {lang === 'bn' ? 'ডিলিট' : 'Delete'}
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'videos' && (
              <div>
                <h2>{lang === 'bn' ? 'ভিডিও ফুটেজ পরিচালনা' : 'Manage Video Footage'}</h2>
                <p className="admin-subtext">
                  {lang === 'bn'
                    ? 'ফেসবুক রিল বা ভিডিওর শিরোনাম এবং লিংক যোগ, পরিবর্তন ও সরান।'
                    : 'Add, edit, reorder, or remove Facebook reel and video links.'}
                </p>

                <form onSubmit={handleAddVideo} className="admin-card-box">
                  <h4>{lang === 'bn' ? '+ নতুন ভিডিও যোগ করুন' : '+ Add New Video'}</h4>
                  <div className="admin-form-grid-4">
                    <input
                      type="text"
                      required
                      placeholder={lang === 'bn' ? 'ভিডিওর শিরোনাম *' : 'Video title *'}
                      value={newVideo.title}
                      onChange={(e) => setNewVideo({ ...newVideo, title: e.target.value })}
                    />
                    <input
                      type="url"
                      required
                      placeholder="https://www.facebook.com/reel/..."
                      value={newVideo.url}
                      onChange={(e) => setNewVideo({ ...newVideo, url: e.target.value })}
                    />
                  </div>
                  <div className="admin-row-actions" style={{ marginTop: '12px' }}>
                    <button type="submit" className="btn-next">
                      {lang === 'bn' ? 'ভিডিও যুক্ত করুন' : 'Add Video'}
                    </button>
                  </div>
                </form>

                <div className="admin-options-list">
                  {(Array.isArray(config.videos) ? config.videos : []).map((video, index, videos) => (
                    <div key={video.id} className="admin-option-row">
                      {editingVideoId === video.id ? (
                        <div className="admin-inline-edit">
                          <input
                            type="text"
                            value={editVideoForm.title}
                            onChange={(e) =>
                              setEditVideoForm({ ...editVideoForm, title: e.target.value })
                            }
                          />
                          <input
                            type="url"
                            value={editVideoForm.url}
                            onChange={(e) =>
                              setEditVideoForm({ ...editVideoForm, url: e.target.value })
                            }
                          />
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="admin-btn-save"
                              onClick={() => {
                                if (!editVideoForm.title.trim() || !editVideoForm.url.trim()) return;
                                updateVideo(video.id, editVideoForm);
                                setEditingVideoId(null);
                              }}
                            >
                              {lang === 'bn' ? 'সংরক্ষণ' : 'Save'}
                            </button>
                            <button
                              type="button"
                              className="admin-btn-ghost"
                              onClick={() => setEditingVideoId(null)}
                            >
                              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div>
                            <strong>{video.title}</strong>
                            <div className="admin-opt-sub">{video.url}</div>
                          </div>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="admin-btn-ghost"
                              disabled={index === 0}
                              onClick={() => moveVideo(video.id, 'up')}
                              title={lang === 'bn' ? 'উপরে সরান' : 'Move up'}
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              className="admin-btn-ghost"
                              disabled={index === videos.length - 1}
                              onClick={() => moveVideo(video.id, 'down')}
                              title={lang === 'bn' ? 'নিচে সরান' : 'Move down'}
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              className="admin-btn-ghost"
                              onClick={() => startEditVideo(video)}
                            >
                              {lang === 'bn' ? 'এডিট' : 'Edit'}
                            </button>
                            <button
                              type="button"
                              className="admin-btn-danger"
                              onClick={() => {
                                if (window.confirm(lang === 'bn' ? 'এই ভিডিওটি মুছে ফেলবেন?' : 'Delete this video?')) {
                                  deleteVideo(video.id);
                                }
                              }}
                            >
                              {lang === 'bn' ? 'মুছুন' : 'Delete'}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'footer' && (
              <div>
                <h2>{lang === 'bn' ? 'ফুটার কন্টেন্ট ও মেনু আইটেম' : 'Footer Content & Menu Items'}</h2>

                <div className="admin-card-box">
                  <h4>
                    {lang === 'bn'
                      ? 'অফিস ঠিকানা, হটলাইন ও সোশ্যাল লিংক'
                      : 'Office Address, Hotline & Socials'}
                  </h4>
                  <div className="admin-form-grid-4">
                    <input
                      type="text"
                      placeholder="Office Address"
                      value={config.footer.address}
                      onChange={(e) => updateFooterContent({ address: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Hotline"
                      value={config.footer.hotline}
                      onChange={(e) => updateFooterContent({ hotline: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Email"
                      value={config.footer.email}
                      onChange={(e) => updateFooterContent({ email: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="WhatsApp Number (88017...)"
                      value={config.footer.whatsappNumber}
                      onChange={(e) => updateFooterContent({ whatsappNumber: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Facebook URL"
                      value={config.footer.socials?.facebook || ''}
                      onChange={(e) =>
                        updateFooterContent({ socials: { facebook: e.target.value } })
                      }
                    />
                    <input
                      type="text"
                      placeholder="Twitter/X URL"
                      value={config.footer.socials?.twitter || ''}
                      onChange={(e) =>
                        updateFooterContent({ socials: { twitter: e.target.value } })
                      }
                    />
                    <input
                      type="text"
                      placeholder="Instagram URL"
                      value={config.footer.socials?.instagram || ''}
                      onChange={(e) =>
                        updateFooterContent({ socials: { instagram: e.target.value } })
                      }
                    />
                    <input
                      type="text"
                      placeholder="Copyright Text"
                      value={config.footer.copyright}
                      onChange={(e) => updateFooterContent({ copyright: e.target.value })}
                    />
                  </div>
                </div>

                <div className="admin-card-box">
                  <h4>{lang === 'bn' ? 'ফুটার কলাম লিংকসমূহ' : 'Footer Column Links'}</h4>

                  <div className="admin-row-actions" style={{ marginBottom: '14px' }}>
                    {FOOTER_COLUMNS.map((col) => (
                      <button
                        key={col.key}
                        type="button"
                        className={activeFooterCol === col.key ? 'admin-btn-save' : 'admin-btn-ghost'}
                        onClick={() => setActiveFooterCol(col.key)}
                      >
                        {lang === 'bn' ? col.labelBn : col.labelEn}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={handleAddFooterLink} className="admin-form-grid-4">
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'লিংক নাম (বাংলা)' : 'Link Label (Bangla)'}
                      value={newFooterLink.labelBn}
                      onChange={(e) =>
                        setNewFooterLink({ ...newFooterLink, labelBn: e.target.value })
                      }
                    />
                    <input
                      type="text"
                      placeholder={lang === 'bn' ? 'লিংক নাম (ইংরেজি)' : 'Link Label (English)'}
                      value={newFooterLink.labelEn}
                      onChange={(e) =>
                        setNewFooterLink({ ...newFooterLink, labelEn: e.target.value })
                      }
                    />
                    <input
                      type="text"
                      placeholder="Link URL (e.g. #builder)"
                      value={newFooterLink.href}
                      onChange={(e) => setNewFooterLink({ ...newFooterLink, href: e.target.value })}
                    />
                    <button type="submit" className="btn-next">
                      {lang === 'bn' ? '+ লিংক যোগ করুন' : '+ Add Link'}
                    </button>
                  </form>

                  <div className="admin-options-list">
                    {(config.footer[activeFooterCol] || []).map((item) => (
                      <div key={item.id} className="admin-option-row">
                        {editingFooterLinkId === item.id ? (
                          <div className="admin-inline-edit">
                            <input
                              type="text"
                              value={editFooterLinkForm.labelBn}
                              onChange={(e) =>
                                setEditFooterLinkForm({
                                  ...editFooterLinkForm,
                                  labelBn: e.target.value,
                                })
                              }
                            />
                            <input
                              type="text"
                              value={editFooterLinkForm.labelEn}
                              onChange={(e) =>
                                setEditFooterLinkForm({
                                  ...editFooterLinkForm,
                                  labelEn: e.target.value,
                                })
                              }
                            />
                            <input
                              type="text"
                              value={editFooterLinkForm.href}
                              onChange={(e) =>
                                setEditFooterLinkForm({
                                  ...editFooterLinkForm,
                                  href: e.target.value,
                                })
                              }
                            />
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                className="admin-btn-save"
                                onClick={() => {
                                  updateFooterColumnLink(
                                    activeFooterCol,
                                    item.id,
                                    editFooterLinkForm
                                  );
                                  setEditingFooterLinkId(null);
                                }}
                              >
                                {lang === 'bn' ? 'সংরক্ষণ' : 'Save'}
                              </button>
                              <button
                                type="button"
                                className="admin-btn-ghost"
                                onClick={() => setEditingFooterLinkId(null)}
                              >
                                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div>
                              <strong>{lang === 'bn' ? item.labelBn : item.labelEn}</strong>
                              <div className="admin-opt-sub">{item.href}</div>
                            </div>
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                className="admin-btn-edit"
                                onClick={() => {
                                  setEditingFooterLinkId(item.id);
                                  setEditFooterLinkForm({
                                    labelBn: item.labelBn,
                                    labelEn: item.labelEn,
                                    href: item.href,
                                  });
                                }}
                              >
                                {lang === 'bn' ? 'এডিট' : 'Edit'}
                              </button>
                              <button
                                type="button"
                                className="admin-btn-delete"
                                onClick={() => deleteFooterColumnLink(activeFooterCol, item.id)}
                              >
                                {lang === 'bn' ? 'ডিলিট' : 'Delete'}
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .admin-field-group {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .admin-field-group label {
          font-size: 0.76rem;
          font-weight: 700;
          color: #475569;
        }
        .admin-checkbox-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 0.88rem;
          font-weight: 600;
          color: #0f172a;
          cursor: pointer;
        }
        .admin-checkbox-align {
          justify-content: flex-end;
          padding-bottom: 6px;
        }
      `}</style>
    </section>
  );
}
