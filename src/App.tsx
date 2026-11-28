import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  TraspasoListing,
  BuyerLeadMessage,
  SiteSettings,
  CategoryItem,
  TestimonialItem,
  FaqItem,
  GuideItem,
  PublishPlan,
  ValuationMultiplier,
  UserProfile,
  LeadStatus,
  UserRole,
  HeroSlide,
  FormSubmissionItem,
  FormSubmissionStatus,
  FormSubmissionType,
} from './types/traspaso';
import { INITIAL_LISTINGS } from './data/mockTraspasos';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_FAQS,
  DEFAULT_GUIDES,
  DEFAULT_PLANS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
  DEFAULT_VALUATION_MULTIPLIERS,
} from './data/defaultCmsData';
import { supabase } from './lib/supabase';
import {
  buildProfileFromAuthUser,
  createFormSubmissionDb,
  createLeadDb,
  deleteCategoryDb,
  deleteFaqDb,
  deleteFormSubmissionDb,
  deleteGuideDb,
  deleteLeadDb,
  deleteListingDb,
  deleteTestimonialDb,
  fetchAllProfiles,
  fetchFormSubmissionsDb,
  fetchInitialAppData,
  fetchLeadsDb,
  fetchUserFavoritesDb,
  fetchUserProfile,
  patchListingFieldsDb,
  saveSiteSettingsDb,
  SupabaseAuthUserLike,
  toggleFavoriteDb,
  updateFormSubmissionDb,
  updateLeadDb,
  updateOwnProfileDb,
  updateUserRoleDb,
  upsertCategoryDb,
  upsertFaqDb,
  upsertGuideDb,
  upsertListingDb,
  upsertPlanDb,
  upsertTestimonialDb,
  upsertValuationMultiplierDb,
} from './services/supabaseData';

import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { FeaturedSection } from './components/FeaturedSection';
import { RecentListingsSection } from './components/RecentListingsSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { DualCTASection } from './components/DualCTASection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { ContactSection } from './components/ContactSection';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';
import { CatalogView } from './components/CatalogView';
import { DashboardView } from './components/DashboardView';
import { ListingDetailModal } from './components/ListingDetailModal';
import { PublishWizardModal } from './components/PublishWizardModal';
import { ValuationCalculatorModal } from './components/ValuationCalculatorModal';
import { LegalAndGuidesModal } from './components/LegalAndGuidesModal';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { TradiaFormsView } from './components/TradiaFormsView';

export default function App() {
  const [currentView, setCurrentView] = useState<'home' | 'catalog' | 'how_it_works' | 'forms' | 'dashboard'>('home');
  const [activeFormTab, setActiveFormTab] = useState<FormSubmissionType>('clasificado');

  // Supabase connection & CMS data state
  const [dbConnected, setDbConnected] = useState(false);
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [permissionsMissing, setPermissionsMissing] = useState(false);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [categories, setCategories] = useState<CategoryItem[]>(DEFAULT_CATEGORIES);
  const [listings, setListings] = useState<TraspasoListing[]>(INITIAL_LISTINGS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(DEFAULT_TESTIMONIALS);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS);
  const [guides, setGuides] = useState<GuideItem[]>(DEFAULT_GUIDES);
  const [plans, setPlans] = useState<PublishPlan[]>(DEFAULT_PLANS);
  const [valuationMultipliers, setValuationMultipliers] = useState<ValuationMultiplier[]>(
    DEFAULT_VALUATION_MULTIPLIERS
  );

  // Auth & Role State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [leads, setLeads] = useState<BuyerLeadMessage[]>([]);
  const [formSubmissions, setFormSubmissions] = useState<FormSubmissionItem[]>([]);

  // Search filters handoff
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [searchState, setSearchState] = useState<string>('');

  // Favorites
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('traspasa_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modals
  const [selectedListing, setSelectedListing] = useState<TraspasoListing | null>(null);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [isValuationModalOpen, setIsValuationModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<'faq' | 'guias' | 'privacidad' | 'terminos' | null>(null);

  const loadAllPublicData = useCallback(async () => {
    const bundle = await fetchInitialAppData();
    setDbConnected(bundle.connected);
    setSchemaMissing(bundle.schemaMissing);
    setPermissionsMissing(bundle.permissionsMissing);
    setSettings(bundle.settings);
    setCategories(bundle.categories);
    setListings(bundle.listings);
    setTestimonials(bundle.testimonials);
    setFaqs(bundle.faqs);
    setGuides(bundle.guides);
    setPlans(bundle.plans);
    setValuationMultipliers(bundle.valuationMultipliers);
  }, []);

  const loadAuthenticatedContext = useCallback(async (authUser: SupabaseAuthUserLike) => {
    // Set immediate fallback profile from signed Supabase Auth session so Dashboard opens right away
    const immediateFallback = buildProfileFromAuthUser(authUser);
    setCurrentUser((prev) => (prev && prev.id === authUser.id ? prev : immediateFallback));

    const { profile, permissionDenied } = await fetchUserProfile(authUser.id, authUser);
    if (permissionDenied) {
      setPermissionsMissing(true);
    }

    const resolvedProfile = profile || immediateFallback;
    setCurrentUser(resolvedProfile);

    if (!permissionDenied) {
      const [userFavs, userLeads] = await Promise.all([
        fetchUserFavoritesDb(resolvedProfile.id),
        fetchLeadsDb(),
      ]);
      if (userFavs.length > 0) setFavorites(userFavs);
      setLeads(userLeads);

      if (resolvedProfile.role === 'admin') {
        const [profiles, subs] = await Promise.all([
          fetchAllProfiles(),
          fetchFormSubmissionsDb(),
        ]);
        setAllUsers(profiles);
        setFormSubmissions(subs);
      } else {
        setAllUsers([]);
        setFormSubmissions([]);
      }
    }
  }, []);

  // Bootstrap data & auth listener
  useEffect(() => {
    loadAllPublicData();

    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        loadAuthenticatedContext(data.session.user);
      }
    });

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadAuthenticatedContext(session.user);
        loadAllPublicData();
      } else {
        setCurrentUser(null);
        setAllUsers([]);
        setLeads([]);
        setFormSubmissions([]);
      }
    });

    return () => {
      authSub.subscription.unsubscribe();
    };
  }, [loadAllPublicData, loadAuthenticatedContext]);

  useEffect(() => {
    try {
      localStorage.setItem('traspasa_favorites', JSON.stringify(favorites));
    } catch {
      // ignore storage errors
    }
  }, [favorites]);

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    setAllUsers([]);
    setLeads([]);
    setFormSubmissions([]);
    if (currentView === 'dashboard') {
      setCurrentView('home');
    }
  };

  const toggleFavorite = async (id: string) => {
    const isCurrentlyFav = favorites.includes(id);
    setFavorites((prev) =>
      isCurrentlyFav ? prev.filter((item) => item !== id) : [...prev, id]
    );
    if (currentUser && dbConnected) {
      await toggleFavoriteDb(currentUser.id, id, isCurrentlyFav);
    }
  };

  // Publicly visible active listings
  const publicListings = useMemo(
    () => listings.filter((l) => l.status === 'activo'),
    [listings]
  );

  const listingCountsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of publicListings) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [publicListings]);

  // ---------- Handlers connected to Supabase ----------

  const handleUpdateOwnProfile = async (updates: {
    fullName: string;
    username?: string;
    phone: string;
    bio?: string;
    avatarUrl?: string;
  }) => {
    if (!currentUser) return;
    if (dbConnected) {
      const updated = await updateOwnProfileDb(currentUser.id, updates);
      setCurrentUser(updated);
      setAllUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    } else {
      const updated: UserProfile = {
        ...currentUser,
        fullName: updates.fullName,
        username: updates.username ?? currentUser.username,
        phone: updates.phone,
        bio: updates.bio ?? currentUser.bio,
        avatarUrl: updates.avatarUrl ?? currentUser.avatarUrl,
      };
      setCurrentUser(updated);
    }
  };

  const handleSaveListing = async (listing: TraspasoListing) => {
    if (dbConnected) {
      const saved = await upsertListingDb(listing);
      setListings((prev) => {
        const exists = prev.some((l) => l.id === saved.id);
        return exists ? prev.map((l) => (l.id === saved.id ? saved : l)) : [saved, ...prev];
      });
    } else {
      setListings((prev) => {
        const exists = prev.some((l) => l.id === listing.id);
        return exists ? prev.map((l) => (l.id === listing.id ? listing : l)) : [listing, ...prev];
      });
    }
  };

  const handleDeleteListing = async (id: string) => {
    if (dbConnected) {
      await deleteListingDb(id);
    }
    setListings((prev) => prev.filter((l) => l.id !== id));
  };

  const handlePatchListing = async (
    id: string,
    dbFields: Record<string, unknown>,
    localPatch: Partial<TraspasoListing>
  ) => {
    if (dbConnected) {
      await patchListingFieldsDb(id, dbFields);
    }
    setListings((prev) => prev.map((l) => (l.id === id ? { ...l, ...localPatch } : l)));
  };

  const handleSaveSettings = async (updated: SiteSettings) => {
    if (dbConnected) {
      await saveSiteSettingsDb(updated);
    }
    setSettings(updated);
  };

  const handleSaveCategory = async (cat: CategoryItem) => {
    if (dbConnected) {
      await upsertCategoryDb(cat);
    }
    setCategories((prev) => {
      const exists = prev.some((c) => c.id === cat.id);
      return exists ? prev.map((c) => (c.id === cat.id ? cat : c)) : [...prev, cat];
    });
  };

  const handleDeleteCategory = async (id: string) => {
    if (dbConnected) {
      await deleteCategoryDb(id);
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const handleSaveTestimonial = async (item: Omit<TestimonialItem, 'id'> & { id?: string }) => {
    if (dbConnected) {
      const saved = await upsertTestimonialDb(item);
      setTestimonials((prev) => {
        const exists = prev.some((t) => t.id === saved.id);
        return exists ? prev.map((t) => (t.id === saved.id ? saved : t)) : [...prev, saved];
      });
    } else {
      const localItem: TestimonialItem = { ...item, id: item.id || `test-${Date.now()}` };
      setTestimonials((prev) => {
        const exists = prev.some((t) => t.id === localItem.id);
        return exists ? prev.map((t) => (t.id === localItem.id ? localItem : t)) : [...prev, localItem];
      });
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (dbConnected) await deleteTestimonialDb(id);
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSaveFaq = async (item: Omit<FaqItem, 'id'> & { id?: string }) => {
    if (dbConnected) {
      const saved = await upsertFaqDb(item);
      setFaqs((prev) => {
        const exists = prev.some((f) => f.id === saved.id);
        return exists ? prev.map((f) => (f.id === saved.id ? saved : f)) : [...prev, saved];
      });
    } else {
      setFaqs((prev) => [...prev, { ...item, id: item.id || `faq-${Date.now()}` }]);
    }
  };

  const handleDeleteFaq = async (id: string) => {
    if (dbConnected) await deleteFaqDb(id);
    setFaqs((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSaveGuide = async (item: Omit<GuideItem, 'id'> & { id?: string }) => {
    if (dbConnected) {
      const saved = await upsertGuideDb(item);
      setGuides((prev) => {
        const exists = prev.some((g) => g.id === saved.id);
        return exists ? prev.map((g) => (g.id === saved.id ? saved : g)) : [...prev, saved];
      });
    } else {
      setGuides((prev) => [...prev, { ...item, id: item.id || `guide-${Date.now()}` }]);
    }
  };

  const handleDeleteGuide = async (id: string) => {
    if (dbConnected) await deleteGuideDb(id);
    setGuides((prev) => prev.filter((g) => g.id !== id));
  };

  const handleSavePlan = async (plan: PublishPlan) => {
    if (dbConnected) await upsertPlanDb(plan);
    setPlans((prev) => prev.map((p) => (p.id === plan.id ? plan : p)));
  };

  const handleSaveMultiplier = async (mult: ValuationMultiplier) => {
    if (dbConnected) await upsertValuationMultiplierDb(mult);
    setValuationMultipliers((prev) =>
      prev.map((m) => (m.categoryId === mult.categoryId ? mult : m))
    );
  };

  const handleSendLead = async (leadData: {
    listingId: string;
    listingTitle: string;
    buyerName: string;
    buyerEmail: string;
    buyerPhone: string;
    message: string;
  }) => {
    if (dbConnected) {
      await createLeadDb({
        ...leadData,
        buyerUserId: currentUser?.id ?? null,
      });
      if (currentUser) {
        const freshLeads = await fetchLeadsDb();
        setLeads(freshLeads);
      }
    } else {
      const newLead: BuyerLeadMessage = {
        id: `lead-${Date.now()}`,
        ...leadData,
        createdAt: new Date().toISOString().split('T')[0],
        status: 'nuevo',
      };
      setLeads((prev) => [newLead, ...prev]);
    }
  };

  const handleUpdateLead = async (
    id: string,
    updates: { status?: LeadStatus; internalNotes?: string }
  ) => {
    if (dbConnected) await updateLeadDb(id, updates);
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...updates } : l)));
  };

  const handleDeleteLead = async (id: string) => {
    if (dbConnected) await deleteLeadDb(id);
    setLeads((prev) => prev.filter((l) => l.id !== id));
  };

  const handleSubmitTradiaForm = async (input: {
    formType: FormSubmissionType;
    contactName: string;
    whatsapp: string;
    titleOrBusiness: string;
    zoneOrLocation: string;
    packageSelected: string;
    summaryText: string;
    payload: Record<string, unknown>;
  }): Promise<{ savedToDb: boolean }> => {
    if (dbConnected) {
      try {
        await createFormSubmissionDb(input);
        if (currentUser?.role === 'admin') {
          const fresh = await fetchFormSubmissionsDb();
          setFormSubmissions(fresh);
        }
        return { savedToDb: true };
      } catch {
        // Fallback to local state so WhatsApp flow still completes cleanly
      }
    }
    const localItem: FormSubmissionItem = {
      id: `sub-${Date.now()}`,
      ...input,
      status: 'nuevo',
      internalNotes: '',
      createdAt: new Date().toISOString().split('T')[0],
    };
    setFormSubmissions((prev) => [localItem, ...prev]);
    return { savedToDb: false };
  };

  const handleUpdateFormSubmission = async (
    id: string,
    updates: { status?: FormSubmissionStatus; internalNotes?: string }
  ) => {
    if (dbConnected) await updateFormSubmissionDb(id, updates);
    setFormSubmissions((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };

  const handleDeleteFormSubmission = async (id: string) => {
    if (dbConnected) await deleteFormSubmissionDb(id);
    setFormSubmissions((prev) => prev.filter((s) => s.id !== id));
  };

  const handleOpenFormTab = (tab: FormSubmissionType) => {
    setActiveFormTab(tab);
    setCurrentView('forms');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateUserRole = async (profileId: string, role: UserRole) => {
    if (dbConnected) await updateUserRoleDb(profileId, role);
    setAllUsers((prev) => prev.map((u) => (u.id === profileId ? { ...u, role } : u)));
  };

  const handleHeroSearch = (params: { keyword: string; category: string; state: string }) => {
    setSearchKeyword(params.keyword);
    setSelectedCategory(params.category || 'all');
    setSearchState(params.state);
    setCurrentView('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setCurrentView('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSlideAction = (action: HeroSlide['buttonAction']) => {
    if (action === 'catalog') {
      setCurrentView('catalog');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'publish') {
      setIsPublishModalOpen(true);
    } else if (action === 'valuation') {
      setIsValuationModalOpen(true);
    } else if (action === 'how_it_works') {
      setCurrentView('how_it_works');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'contact') {
      const el = document.getElementById('contacto');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const similarListings = selectedListing
    ? publicListings
        .filter(
          (l) =>
            l.id !== selectedListing.id &&
            (l.category === selectedListing.category ||
              l.location.state === selectedListing.location.state)
        )
        .slice(0, 3)
    : [];

  const vis = settings.sectionVisibility;

  return (
    <div className="min-h-screen bg-white text-[#0F1014] flex flex-col font-sans selection:bg-[#F6710C] selection:text-white">
      <Header
        currentView={currentView}
        onNavigate={(view) => {
          if (view === 'legal') {
            setLegalModalTab('faq');
          } else if (view === 'dashboard' && !currentUser) {
            setIsAuthModalOpen(true);
          } else {
            setCurrentView(view as any);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        onOpenPublish={() => setIsPublishModalOpen(true)}
        onOpenValuation={() => setIsValuationModalOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onSignOut={handleSignOut}
        currentUser={currentUser}
        favoritesCount={favorites.length}
        settings={settings}
      />

      <main className="flex-1">
        {currentView === 'home' && (
          <>
            {vis.showHero !== false && (
              <HeroSection
                settings={settings}
                categories={categories}
                listingCountsByCategory={listingCountsByCategory}
                onSearch={handleHeroSearch}
                onSelectCategory={handleCategorySelect}
                selectedCategory={selectedCategory}
                onSlideAction={handleSlideAction}
              />
            )}

            {vis.showFeaturedListings !== false && (
              <FeaturedSection
                listings={publicListings}
                onSelectListing={(l) => setSelectedListing(l)}
                onToggleFavorite={toggleFavorite}
                favorites={favorites}
                onViewAll={() => {
                  setCurrentView('catalog');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {vis.showRecentListings !== false && (
              <RecentListingsSection
                listings={publicListings}
                onSelectListing={(l) => setSelectedListing(l)}
                onToggleFavorite={toggleFavorite}
                favorites={favorites}
                onViewAll={() => {
                  setCurrentView('catalog');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {vis.showHowItWorks !== false && <HowItWorksSection settings={settings} />}

            {vis.showDualCta !== false && (
              <DualCTASection
                settings={settings}
                onExploreCatalog={() => {
                  setCurrentView('catalog');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenPublish={() => setIsPublishModalOpen(true)}
              />
            )}

            {(vis.showMetrics !== false || vis.showTestimonials !== false) && (
              <TestimonialsSection settings={settings} testimonials={testimonials} />
            )}

            {vis.showContactSection !== false && <ContactSection settings={settings} />}
          </>
        )}

        {currentView === 'catalog' && (
          <CatalogView
            listings={publicListings}
            categories={categories}
            onSelectListing={(l) => setSelectedListing(l)}
            onToggleFavorite={toggleFavorite}
            favorites={favorites}
            initialCategory={selectedCategory}
            initialKeyword={searchKeyword}
            initialState={searchState}
          />
        )}

        {currentView === 'how_it_works' && (
          <div className="py-6">
            <HowItWorksSection settings={settings} />
            <DualCTASection
              settings={settings}
              onExploreCatalog={() => {
                setCurrentView('catalog');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenPublish={() => setIsPublishModalOpen(true)}
            />
            {vis.showContactSection !== false && <ContactSection settings={settings} />}
          </div>
        )}

        {currentView === 'forms' && (
          <TradiaFormsView
            settings={settings}
            initialTab={activeFormTab}
            onSubmitForm={handleSubmitTradiaForm}
          />
        )}

        {currentView === 'dashboard' && (
          <DashboardView
            currentUser={currentUser}
            dbConnected={dbConnected}
            schemaMissing={schemaMissing}
            permissionsMissing={permissionsMissing}
            listings={listings}
            categories={categories}
            settings={settings}
            testimonials={testimonials}
            faqs={faqs}
            guides={guides}
            plans={plans}
            valuationMultipliers={valuationMultipliers}
            favorites={favorites}
            leads={leads}
            formSubmissions={formSubmissions}
            allUsers={allUsers}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onSelectListing={(l) => setSelectedListing(l)}
            onOpenPublish={() => setIsPublishModalOpen(true)}
            onToggleFavorite={toggleFavorite}
            onSaveListing={handleSaveListing}
            onDeleteListing={handleDeleteListing}
            onPatchListing={handlePatchListing}
            onSaveSettings={handleSaveSettings}
            onSaveCategory={handleSaveCategory}
            onDeleteCategory={handleDeleteCategory}
            onSaveTestimonial={handleSaveTestimonial}
            onDeleteTestimonial={handleDeleteTestimonial}
            onSaveFaq={handleSaveFaq}
            onDeleteFaq={handleDeleteFaq}
            onSaveGuide={handleSaveGuide}
            onDeleteGuide={handleDeleteGuide}
            onSavePlan={handleSavePlan}
            onSaveMultiplier={handleSaveMultiplier}
            onUpdateLead={handleUpdateLead}
            onDeleteLead={handleDeleteLead}
            onUpdateFormSubmission={handleUpdateFormSubmission}
            onDeleteFormSubmission={handleDeleteFormSubmission}
            onUpdateUserRole={handleUpdateUserRole}
            onUpdateOwnProfile={handleUpdateOwnProfile}
          />
        )}
      </main>

      <Footer
        settings={settings}
        categories={categories}
        onNavigate={(view) => {
          if (view === 'dashboard' && !currentUser) {
            setIsAuthModalOpen(true);
            return;
          }
          setCurrentView(view as any);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenLegal={(tab) => setLegalModalTab(tab)}
        onOpenValuation={() => setIsValuationModalOpen(true)}
        onSelectCategory={handleCategorySelect}
        onOpenFormTab={handleOpenFormTab}
      />

      {/* Customizable Floating WhatsApp Button */}
      <WhatsAppFloatingButton config={settings.whatsappWidget} />

      {selectedListing && (
        <ListingDetailModal
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
          onToggleFavorite={toggleFavorite}
          isFavorite={favorites.includes(selectedListing.id)}
          similarListings={similarListings}
          onSelectSimilar={(sim) => setSelectedListing(sim)}
          onSendLead={handleSendLead}
        />
      )}

      {isPublishModalOpen && (
        <PublishWizardModal
          categories={categories}
          plans={plans}
          currentUser={currentUser}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          onClose={() => setIsPublishModalOpen(false)}
          onPublishSuccess={handleSaveListing}
        />
      )}

      {isValuationModalOpen && (
        <ValuationCalculatorModal
          multipliers={valuationMultipliers}
          onClose={() => setIsValuationModalOpen(false)}
          onOpenPublish={() => {
            setIsValuationModalOpen(false);
            setIsPublishModalOpen(true);
          }}
        />
      )}

      {legalModalTab && (
        <LegalAndGuidesModal
          onClose={() => setLegalModalTab(null)}
          defaultTab={legalModalTab}
          settings={settings}
          faqs={faqs}
          guides={guides}
        />
      )}

      {isAuthModalOpen && (
        <AuthModal
          onClose={() => setIsAuthModalOpen(false)}
          onAuthSuccess={(authUser) => {
            if (authUser) {
              loadAuthenticatedContext(authUser);
            }
            loadAllPublicData();
            setCurrentView('dashboard');
          }}
        />
      )}
    </div>
  );
}
