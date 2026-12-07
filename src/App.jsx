import { faInstagram, faTiktok, faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { /*  faLocationDot,  */ faPhone, faShare } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from "@vercel/speed-insights/react";
import { useEffect, useRef, useState } from 'react';
import './App.css';
import styles from './styles/App.module.css';
/* import contact from '../assets/contact.svg'; */
/* import nezaBorder from '../assets/neza-logo-border.svg'; */
/* import Modal from './Modal'; */
import LastStoryAccesories from './assets/LastStoryAccesories.webp';
import LastStoryWatches from './assets/LastStoryWatches.webp';
import nezaLogo from './assets/neza-logo.svg';
import profile from './assets/profile.webp';
import profile_accesorios_dark from './assets/profile_accesorios2.webp';
import profile_accesorios from './assets/profile_accesorios_dark2.webp';
import profile_dark from './assets/profile_dark.webp';
import ref from './assets/ref.webp';
import referenceStory1 from './assets/ref1.webp';
import referenceStory10 from './assets/ref10.webp';
import referenceStory11 from './assets/ref11.webp';
import referenceStory2 from './assets/ref2.webp';
import referenceStory3 from './assets/ref3.webp';
import referenceStory4 from './assets/ref4.webp';
import referenceStory5 from './assets/ref5.webp';
import referenceStory6 from './assets/ref6.webp';
import referenceStory7 from './assets/ref7.webp';
import referenceStory8 from './assets/ref8.webp';
import referenceStory9 from './assets/ref9.webp';
import referenceAccessoryStory1 from './assets/refAccesories1.webp';
import referenceAccessoryStory2 from './assets/refAccesories2.webp';
import referenceAccessoryStory3 from './assets/refAccesories3.webp';
import referenceAccessoryStory4 from './assets/refAccesories4.webp';
import referenceAccessoryStory5 from './assets/refAccesories5.webp';
import referenceAccessoryStory6 from './assets/refAccesories6.webp';
import referenceAccessoryStory7 from './assets/refAccesories7.webp';
import referenceAccessoryStory8 from './assets/refAccesories8.webp';
import referenceAccessoryStory9 from './assets/refAccesories9.webp';
import shippingStory1 from './assets/ship1.webp';
import shippingStory2 from './assets/ship2.webp';
import shippingStory3 from './assets/ship3.webp';
import shippingAccessoryStory1 from './assets/shipAccesories1.webp';
import shippingAccessoryStory2 from './assets/shipAccesories2.webp';
import shippingAccessoryStory3 from './assets/shipAccesories3.webp';
import shippingAccessoryStory4 from './assets/shipAccesories4.webp';
import ships from './assets/ships.webp';
import Card from './components/Card';
import Modal from './components/Modal';
import ModalPolicies from './components/ModalPolicies';
import ModalStories from './components/ModalStories';
import PaginationButtons from './components/PaginationButtons';
import usePagination from './components/usePagination';

function App() {
  /* set to true for development mode */
  const [isOnDevelopment, setIsOnDevelopment] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches
  );
  const modalRef = useRef(null);
  const referencesModalRef = useRef(null);
  const modalPoliciesRef = useRef(null);
  const modalRefSettings = useRef(null);
  const [tabs, setTabs] = useState(() => {
    const hash = window.location.hash;
    const tabName = hash.startsWith('#accessory-')
      ? 'Accesorios'
      : hash.startsWith('#watch-')
        ? 'Relojes'
        : new URLSearchParams(window.location.search).get('tab') || 'Relojes';

    return [
      {
        id: 1,
        name: 'Relojes',
        active: tabName === 'Relojes'
      },
      {
        id: 2,
        name: 'Accesorios',
        active: tabName === 'Accesorios'
      },
    ];
  });

  const [watchCatalog, setWatchCatalog] = useState([]);
  const [accessoryCatalog, setAccessoryCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingAccessories, setLoadingAccessories] = useState(true);
  const [watchError, setWatchError] = useState('');
  const [accessoryError, setAccessoryError] = useState('');
  const [watchHash, setWatchHash] = useState(() => window.location.hash);
  const handledWatchHash = useRef(null);
  const handledAccessoryHash = useRef(null);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      setWatchHash(hash);

      if (hash.startsWith('#watch-') || hash.startsWith('#accessory-')) {
        const tabName = hash.startsWith('#watch-') ? 'Relojes' : 'Accesorios';
        setTabs((prevTabs) =>
          prevTabs.map((tab) => ({
            ...tab,
            active: tab.name === tabName,
          }))
        );
      }
    };

    window.addEventListener('hashchange', handleHashChange);

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
    const handleColorSchemeChange = (event) => setIsDarkMode(event.matches);

    if (colorScheme.addEventListener) {
      colorScheme.addEventListener('change', handleColorSchemeChange);
    } else {
      colorScheme.addListener(handleColorSchemeChange);
    }

    return () => {
      if (colorScheme.removeEventListener) {
        colorScheme.removeEventListener('change', handleColorSchemeChange);
      } else {
        colorScheme.removeListener(handleColorSchemeChange);
      }
    };
  }, []);

  useEffect(() => {
    const fetchWatches = async () => {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 12_000);

      try {
        const response = await fetch(
          '/api/getWatches',
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        if (Array.isArray(data)) {
          setWatchCatalog(data);
          setWatchError('');
          /* console.log(data[0]); */
        } else {
          throw new Error('Unexpected data format');
        }
      } catch (error) {
        if (error.name === 'AbortError') {
          setWatchError('La conexión con el catálogo tardó demasiado.');
          //console.error('Timeout fetching watches');
        } else {
          setWatchError('No se pudo cargar el catálogo de relojes.');
          //console.error('Error fetching watches:', error);
        }
        /* setError(error.message); */
      } finally {
        window.clearTimeout(timeoutId);
        setLoading(false);
      }
    };

    fetchWatches();
  }, []);

  // fetch accessories from the backend API and store them in the accessoryCatalog state
  useEffect(() => {
    const fetchAccessories = async () => {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 12_000);

      try {
        const response = await fetch(
          '/api/getAccessories',
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        if (Array.isArray(data)) {
          setAccessoryCatalog(data);
          setAccessoryError('');
          //console.log(data[0]);
        } else {
          throw new Error('Unexpected data format');
        }
      } catch (error) {
        if (error.name === 'AbortError') {
          setAccessoryError('La conexión con el catálogo tardó demasiado.');
          //console.error('Timeout fetching accessories');
        } else {
          setAccessoryError('No se pudo cargar el catálogo de accesorios.');
          //console.error('Error fetching accessories:', error);
        }
      } finally {
        window.clearTimeout(timeoutId);
        setLoadingAccessories(false);
      }
    };

    fetchAccessories();
  }, []);

  /* const [currentFilter, setCurrentFilter] = useState('all');
  const [currentOrder, setCurrentOrder] = useState('none');
  const [watches, setWatches] = useState(watchCatalog); */

  const [recordsPerPage, setRecordsPerPage] = useState(10);

  /* const { maxPage, page, isDataGreaterThanZero, isDataGreaterThanPageSize, isFirstStep, isLastStep, next, previous, reset, goTo, pageValues } = usePagination({
    values: watches,
    pageSize: recordsPerPage
  });

  const getFilteredAndSortedWatches = (filter, order) => {
    let result;

    if (filter === 'all') {
      result = watchCatalog;
    } else if (filter === 'bestSeller') {
      result = watchCatalog.filter((watch) => watch.bestSeller === true);
    } else if (filter === 'inStock') {
      result = watchCatalog.filter((watch) => watch.inStock === true);
    } else if (filter === 'outOfStock') {
      result = watchCatalog.filter((watch) => watch.inStock === false);
    } else {
      result = watchCatalog.filter((watch) => watch.brand === filter);
    }

    if (order === 'asc') {
      result = [...result].sort((a, b) => {
        const priceA = parseFloat(a.price.replace('$', ''));
        const priceB = parseFloat(b.price.replace('$', ''));

        return priceA - priceB;
      });
    }

    if (order === 'desc') {
      result = [...result].sort((a, b) => {
        const priceA = parseFloat(a.price.replace('$', ''));
        const priceB = parseFloat(b.price.replace('$', ''));

        return priceB - priceA;
      });
    }

    return result;
  };

  const filterWatches = (filter) => {
    setCurrentFilter(filter);

    const result = getFilteredAndSortedWatches(
      filter,
      currentOrder
    );

    setWatches(result);
  };

  const orderWatchesByPrice = (order) => {
    setCurrentOrder(order);

    const result = getFilteredAndSortedWatches(
      currentFilter,
      order
    );

    setWatches(result);
  }; */

  /* handle tab switching */
  /* const handleTabClick = (id) => {
    setTabs(tabs.map((tab) => ({
      ...tab,
      active: tab.id === id,
    })));
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabName = params.get('tab') || 'Socials';

    setTabs(tabs.map((tab) => ({
      ...tab,
      active: tab.name === tabName,
    })));
  }, []);

  useEffect(() => {
    const activeTab = tabs.find(tab => tab.active);
    if (activeTab) {
      window.history.pushState(null, "", `?tab=${activeTab.name}`);
    }
  }, [tabs]); */

  /* handle tab switching */
  /* const handleTabClick = (id) => {
    const newTabs = tabs.map((tab) => ({
      ...tab,
      active: tab.id === id,
    }));
    setTabs(newTabs);

    const activeTab = newTabs.find(tab => tab.active);
    if (activeTab) {
      window.history.pushState({ tab: activeTab.name }, "", `?tab=${activeTab.name}`);
    }
  };

  useEffect(() => {
    const handlePopstate = (event) => {
      const tabName = event.state?.tab || new URLSearchParams(window.location.search).get('tab') || 'Socials';
      setTabs(prevTabs => prevTabs.map((tab) => ({
        ...tab,
        active: tab.name === tabName,
      })));
    };

    window.addEventListener('popstate', handlePopstate);
    return () => window.removeEventListener('popstate', handlePopstate);
  }, []); */

  /* when the URL changes and on mount, update the active tab */
  const setActiveTabFromURL = () => {
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash;
    setWatchHash(hash);
    const tabName = hash.startsWith("#accessory-")
      ? "Accesorios"
      : hash.startsWith("#watch-")
        ? "Relojes"
        : params.get("tab") || "Relojes";

    setTabs((prevTabs) =>
      prevTabs.map((tab) => ({
        ...tab,
        active: tab.name === tabName,
      }))
    );
  };

  /* on mount read the URL and when the user navigates back or forward in the browser, update the active tab */
  useEffect(() => {
    setActiveTabFromURL();

    window.addEventListener("popstate", setActiveTabFromURL);

    return () => {
      window.removeEventListener("popstate", setActiveTabFromURL);
    };
  }, []);

  /* when the active tab changes, update the URL */
  /* useEffect(() => {
    const activeTab = tabs.find((tab) => tab.active);
    if (!activeTab) return;

    const params = new URLSearchParams(window.location.search);
    const currentTab = params.get("tab");

    if (currentTab !== activeTab.name) {
      window.history.pushState(null, "", `?tab=${activeTab.name}`);
    }
  }, [tabs]); */

  /*  handle tab switching */
  const handleTabClick = (id) => {
    setTabs((prevTabs) =>
      prevTabs.map((tab) => ({
        ...tab,
        active: tab.id === id,
      }))
    );
  };

  /* update the URL when the active tab changes */
  useEffect(() => {
    const activeTab = tabs.find((tab) => tab.active);

    if (!activeTab) return;

    const params = new URLSearchParams(window.location.search);
    const currentTab = params.get("tab");
    const hash = window.location.hash;
    const hashMatchesActiveTab =
      (activeTab.name === 'Relojes' && hash.startsWith('#watch-'))
      || (activeTab.name === 'Accesorios' && hash.startsWith('#accessory-'));
    const hashToKeep = hashMatchesActiveTab ? hash : '';

    if (currentTab !== activeTab.name || (hash && !hashMatchesActiveTab)) {
      window.history.pushState(
        null,
        "",
        `?tab=${activeTab.name}${hashToKeep}`
      );
    }
  }, [tabs]);

  /* validate the watch id after the catalog has loaded */
  useEffect(() => {
    if (loading) return;

    const hash = watchHash;

    if (!hash.startsWith('#watch-')) return;

    const watchId = hash.replace('#watch-', '');

    const watchExists = watchCatalog.some(
      (watch) => String(watch.id) === watchId
    );

    if (!watchExists) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}?tab=Relojes`
      );
    }
  }, [loading, watchCatalog, watchHash]);

  useEffect(() => {
    if (loadingAccessories) return;

    const hash = watchHash;

    if (!hash.startsWith('#accessory-')) return;

    const accessoryId = hash.replace('#accessory-', '');
    const accessoryExists = accessoryCatalog.some(
      (accessory) => String(accessory.id) === accessoryId
    );

    if (!accessoryExists) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}?tab=Accesorios`
      );
    }
  }, [loadingAccessories, accessoryCatalog, watchHash]);

  const handleShare = () => {
    const shareData = {
      title: 'El Padrino Relojero',
      text: 'Check out El Padrino Relojero!',
      url: 'https://www.elpadrinorelojero.com',
    };

    if (navigator.share) {
      navigator.share(shareData)
        .then(() => console.log('Shared successfully'))
        .catch((error) => console.error('Error sharing:', error));
    } else {
      alert('Sharing is not supported in this browser.');
    }
  };

  const handleModal = () => {
    modalRef.current?.open(
      "Padrinos y Madrinas 🤝",
      "Soy David Juárez, El Padrino Relojero. Ofrezco relojes y accesorios de alta calidad, con productos exclusivos y atención personalizada. Contáctame por WhatsApp para más información."
    );
  }

  const getInstagramUrl = () =>
    tabs.find((tab) => tab.active)?.name === 'Accesorios'
      ? 'https://www.instagram.com/elpadrino_accesorios/'
      : 'https://www.instagram.com/elpadrino_relojero/';

  const openReferences = () => {
    const isAccessories = tabs.find((tab) => tab.active)?.name === 'Accesorios';
    const instagramUrl = getInstagramUrl();

    referencesModalRef.current?.open({
      title: 'Referencias 🤝',
      images: isAccessories
        ? [
            referenceAccessoryStory1,
            referenceAccessoryStory2,
            referenceAccessoryStory3,
            referenceAccessoryStory4,
            referenceAccessoryStory5,
            referenceAccessoryStory6,
            referenceAccessoryStory7,
            referenceAccessoryStory8,
            referenceAccessoryStory9,
            LastStoryAccesories,
          ]
        : [
            referenceStory1,
            referenceStory2,
            referenceStory3,
            referenceStory4,
            referenceStory5,
            referenceStory6,
            referenceStory7,
            referenceStory8,
            referenceStory9,
            referenceStory10,
            referenceStory11,
            LastStoryWatches,
          ],
      btn: 'Cerrar',
      instagramUrl,
      lastImageLink: instagramUrl,
    });
  };

  const openShippingStory = () => {
    const isAccessories = tabs.find((tab) => tab.active)?.name === 'Accesorios';
    const instagramUrl = getInstagramUrl();

    referencesModalRef.current?.open({
      title: 'Envíos 📦',
      images: isAccessories
        ? [
            shippingAccessoryStory1,
            shippingAccessoryStory2,
            shippingAccessoryStory3,
            shippingAccessoryStory4,
            LastStoryAccesories,
          ]
        : [shippingStory1, shippingStory2, shippingStory3, LastStoryWatches],
      btn: 'Cerrar',
      instagramUrl,
      lastImageLink: instagramUrl,
    });
  };

  const openSettings = () => {
    /* console.log("Open Settings Modal"); */

    modalRefSettings.current?.open();
  }

  const activeTab = tabs.find((tab) => tab.active) || tabs[0];

  const openPoliciesModal = () => {
    modalPoliciesRef.current?.open();
  }

  const [currentFilter, setCurrentFilter] = useState("all");
  const [currentOrder, setCurrentOrder] = useState("none");
  const [currentWatchGenderFilter, setCurrentWatchGenderFilter] = useState("none");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentAccessoryFilter, setCurrentAccessoryFilter] = useState("all");
  const [currentAccessoryOrder, setCurrentAccessoryOrder] = useState("none");
  const [currentAccessoryGenderOrder, setCurrentAccessoryGenderOrder] = useState("none");
  const [accessorySearchTerm, setAccessorySearchTerm] = useState("");

  const normalizeText = (value) =>
    String(value ?? "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const getNumericPrice = (price) =>
    Number(String(price ?? "").replace(/[^0-9.-]/g, ""));

  const getFilteredAndSortedWatches = (filter, order, genderFilter, term) => {
    let result = [...watchCatalog];

    if (filter === "bestSeller") {
      result = result.filter((watch) => watch.bestSeller);
    } else if (filter === "inStock") {
      result = result.filter((watch) => watch.inStock);
    } else if (filter === "outOfStock") {
      result = result.filter((watch) => !watch.inStock);
    } else if (filter !== "all") {
      result = result.filter((watch) => watch.brand === filter);
    }

    if (genderFilter === "isForWoman") {
      result = result.filter((watch) => watch.isForWoman === true);
    } else if (genderFilter === "isForMan") {
      result = result.filter((watch) => watch.isForWoman === false);
    }

    const searchWords = normalizeText(term)
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (searchWords.length > 0) {
      result = result.filter((watch) => {
        const searchableText = normalizeText(
          `${watch.name} ${watch.brand} ${watch.description} ${watch.price}`
        );

        return searchWords.some((word) =>
          searchableText.includes(word)
        );
      });
    }

    if (order === "asc") {
      result.sort((a, b) => getNumericPrice(a.price) - getNumericPrice(b.price));
    } else if (order === "desc") {
      result.sort((a, b) => getNumericPrice(b.price) - getNumericPrice(a.price));
    }

    return result;
  };

  const getFilteredAndSortedAccessories = (filter, order, genderOrder, term) => {
    let result = [...accessoryCatalog];

    if (filter === "bestSeller") {
      result = result.filter((accessory) => accessory.bestSeller);
    } else if (filter === "inStock") {
      result = result.filter((accessory) => accessory.inStock);
    } else if (filter === "outOfStock") {
      result = result.filter((accessory) => !accessory.inStock);
    } else if (filter === "isForWoman") {
      result = result.filter((accessory) => accessory.isForWoman === true);
    } else if (filter === "isForMan") {
      result = result.filter((accessory) => accessory.isForWoman === false);
    } else if (filter !== "all") {
      result = result.filter((accessory) => accessory.brand === filter);
    }

    if (genderOrder === "isForMan") {
      result = result.filter((accessory) => accessory.isForWoman === false);
    } else if (genderOrder === "isForWoman") {
      result = result.filter((accessory) => accessory.isForWoman === true);
    }

    const searchWords = normalizeText(term)
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (searchWords.length > 0) {
      result = result.filter((accessory) => {
        const searchableText = normalizeText(
          `${accessory.name} ${accessory.brand} ${accessory.description} ${accessory.price}`
        );

        return searchWords.some((word) =>
          searchableText.includes(word)
        );
      });
    }

    if (order === "asc") {
      result.sort((a, b) => getNumericPrice(a.price) - getNumericPrice(b.price));
    } else if (order === "desc") {
      result.sort((a, b) => getNumericPrice(b.price) - getNumericPrice(a.price));
    }

    return result;
  };

  const watches = getFilteredAndSortedWatches(
    currentFilter,
    currentOrder,
    currentWatchGenderFilter,
    searchTerm
  );

  const accessories = getFilteredAndSortedAccessories(
    currentAccessoryFilter,
    currentAccessoryOrder,
    currentAccessoryGenderOrder,
    accessorySearchTerm
  );

  const {
    maxPage,
    page,
    isDataGreaterThanPageSize,
    isFirstStep,
    isLastStep,
    next,
    previous,
    reset,
    goTo,
    pageValues
  } = usePagination({
    values: watches,
    pageSize: recordsPerPage
  });

  const {
    maxPage: maxPageAccessories,
    page: pageAccessories,
    isDataGreaterThanPageSize: isDataGreaterThanPageSizeAccessories,
    isFirstStep: isFirstStepAccessories,
    isLastStep: isLastStepAccessories,
    next: nextAccessories,
    previous: previousAccessories,
    reset: resetAccessories,
    goTo: goToAccessories,
    pageValues: pageValuesAccessories
  } = usePagination({
    values: accessories,
    pageSize: recordsPerPage
  });

  /* Navigate to and scroll to a watch referenced by the URL hash */
  useEffect(() => {
    const hash = watchHash;

    if (!hash.startsWith('#watch-')) return;
    if (handledWatchHash.current === hash) return;

    const watchId = hash.replace('#watch-', '');
    const watchIndex = watches.findIndex(
      (watch) => String(watch.id) === watchId
    );

    if (watchIndex === -1) return;

    const targetPage = Math.floor(watchIndex / recordsPerPage);

    if (page !== targetPage) {
      goTo(targetPage);
      return;
    }

    const scrollToWatch = () => {
      const element = document.getElementById(`watch-${watchId}`);

      if (!element) return;

      element.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      handledWatchHash.current = hash;
    };

    const timeoutId = setTimeout(scrollToWatch, 50);

    return () => clearTimeout(timeoutId);
  }, [goTo, page, recordsPerPage, watchHash, watches]);

  useEffect(() => {
    const hash = watchHash;

    if (!hash.startsWith('#accessory-')) return;
    if (handledAccessoryHash.current === hash) return;

    const accessoryId = hash.replace('#accessory-', '');
    const accessoryIndex = accessories.findIndex(
      (accessory) => String(accessory.id) === accessoryId
    );

    if (accessoryIndex === -1) return;

    const targetPage = Math.floor(accessoryIndex / recordsPerPage);

    if (pageAccessories !== targetPage) {
      goToAccessories(targetPage);
      return;
    }

    const scrollToAccessory = () => {
      const element = document.getElementById(`accessory-${accessoryId}`);

      if (!element) return;

      element.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      handledAccessoryHash.current = hash;
    };

    const timeoutId = setTimeout(scrollToAccessory, 50);

    return () => clearTimeout(timeoutId);
  }, [goToAccessories, pageAccessories, recordsPerPage, watchHash, accessories]);

  const filterWatches = (filter) => {
    setCurrentFilter(filter);
    reset();
  };

  const orderWatchesByPrice = (order) => {
    setCurrentOrder(order);
    reset();
  };

  const filterWatchesByGender = (gender) => {
    setCurrentWatchGenderFilter(gender);
    reset();
  };

  const showItemsPerPage = (items) => {
    setRecordsPerPage(items);
    reset();
  };

  const searchWatches = (term) => {
    setSearchTerm(term);
    reset();
  }

  const filterAccessories = (filter) => {
    setCurrentAccessoryFilter(filter);
    resetAccessories();
  };

  const orderAccessoriesByPrice = (order) => {
    setCurrentAccessoryOrder(order);
    resetAccessories();
  };

  const orderAccessoriesByGender = (order) => {
    setCurrentAccessoryGenderOrder(order);
    resetAccessories();
  };

  const searchAccessories = (term) => {
    setAccessorySearchTerm(term);
    resetAccessories();
  };

  return (
    <>
      <Analytics />
      <SpeedInsights />
      <nav className={styles.navbar}>
        <h2 className={styles.navbarTitle}>El Padrino {activeTab.name}</h2>
      </nav>

      <div className={styles.switchTab}>
        {
          tabs.map((tab) => (
            <button
              key={tab.id}
              className={`${styles.tabButton} ${tab.active ? styles.activeTab : ''}`}
              onClick={() => handleTabClick(tab.id)}
            >
              {tab.name}
            </button>
          ))
        }
      </div>

      <div className={styles.linkInBio}>
        {/* TODO: ADD Modal like Instagram Stories */}
        <figure className={styles.profileFigure}>
          <img
            src={
              tabs.find(tab => tab.active).name === 'Relojes'
                ? (isDarkMode ? profile_dark : profile)
                : (isDarkMode ? profile_accesorios_dark : profile_accesorios)
            }
            alt="My Profile Picture"
            className={styles.profileImage}
            onClick={handleModal}
          />
          {/* <div className={styles.onlineStatus}> */}
          {/* <span className={styles.statusIndicator}></span> */}
          {/* <span>Online</span> */}
          {/* </div> */}
        </figure>
        <header className={styles.header}>
          <h1 className={styles.heading}>El Padrino {activeTab.name === 'Relojes' ? 'Relojero' : 'Accesorios'}</h1>
          <span className={styles.username}>
            {
              tabs.find(tab => tab.active).name === 'Relojes' && ('@elpadrino_relojero')
            }
            {
              tabs.find(tab => tab.active).name === 'Accesorios' && ('@elpadrino_accessorios')
            }
          </span>

          {/* <div className={styles.description}>
            <span className={styles.location}>
              <FontAwesomeIcon icon={faLocationDot} />
              Mexico  City, Mexico
            </span> */}
          {/* <span className={styles.role}>Full Stack Developer</span>
            <span className={styles.tagline}>Building the future, one line of code at a time.</span> */}
          {/* <span className={styles.roles}>Full-Stack Developer | Front-End Developer | Back-End Developer | Data Scientist | Mobile Developer </span> */}
          {/* <span className={styles.stack}>#JavaScript #React #NodeJS #Python #Django #Flutter #TechEnthusiast</span> */}
          {/* <span className={styles.hashtags}>#coding #programming #developer #technology #innovation</span> */}

          {/* <span className={styles.skills}>
              Skills:
              Web Development
              •
              Software Development
              •
              Business Analytics
              •
              Graphic Design
              •
              Digital Marketing
            </span> */}
          {/* </div> */}

          <div className={styles.stats}>
            {
              tabs.find(tab => tab.active).name === 'Relojes' && (
                <>
                  <div className={styles.stat}>
                    <span>5K+</span>
                    <span>Ventas</span>
                  </div>

                  <div className={styles.stat}>
                    <span>2k+</span>
                    <span>Clientes</span>
                  </div>

                  <div className={styles.stat}>
                    <span>250+</span>
                    <span>Modelos</span>
                  </div>
                </>
              )
            }
            {
              tabs.find(tab => tab.active).name === 'Accesorios' && (
                <>
                  <div className={styles.stat}>
                    <span>1K+</span>
                    <span>Ventas</span>
                  </div>

                  <div className={styles.stat}>
                    <span>500+</span>
                    <span>Clientes</span>
                  </div>

                  <div className={styles.stat}>
                    <span>50+</span>
                    <span>Artículos</span>
                  </div>
                </>
              )
            }
          </div>

          <div className={styles.bio}>
            {
              tabs.find(tab => tab.active).name === 'Relojes' && (
                <>
                  <span className={styles.categoy}>
                    Relojes{/*  Jewelry/watches */}
                  </span>
                  <span className={styles.tagline}>
                    Cada hombre tiene su propio destino🌹
                  </span>
                  <span className={styles.owner}>
                    By: El Padrino ⌚️
                  </span>
                  <span>
                    Entregas personales 🤝
                  </span>
                  <span>
                    Envíos Gratis ✈️
                  </span>
                  <div className={styles.location}>
                    {/* <FontAwesomeIcon icon={faLocationDot} className={styles.icon} /> */}
                    CDMX 🇲🇽
                  </div>
                </>
              )
            }
            {
              tabs.find(tab => tab.active).name === 'Accesorios' && (
                <>
                  <span className={styles.categoy}>
                    Accesorios 💼{/*  Jewelry/watches */}
                  </span>
                  <span className={styles.tagline}>
                    Madrinas y Padrinos ❤️
                  </span>
                  <span className={styles.owner}>
                    By: El Padrino 🌹
                  </span>
                  {/* <span>
                    Envíos Gratis ✈️
                  </span> */}
                  <div className={styles.location}>
                    {/* <FontAwesomeIcon icon={faLocationDot} className={styles.icon} /> */}
                    CDMX 🇲🇽
                  </div>
                </>
              )
            }
          </div>

          <div className={styles.highlightsContainer}>
            <button type="button" className={styles.highlight} onClick={openShippingStory}>
              <img src={ships} alt="Highlight 1" className={styles.highlightImage} />
              <span className={styles.highlightLabel}>Envíos 📦</span>
            </button>
            <button type="button" className={styles.highlight} onClick={openReferences}>
              <img src={ref} alt="Highlight 2" className={styles.highlightImage} />
              <span className={styles.highlightLabel}>Referencias 🤝</span>
            </button>
          </div>

          <div className={styles.policiesContainer}>
            {/* <span className={styles.paymentMethods}>
              Métodos de Pago:
              <span className={styles.paymentMethod}>Efectivo</span>
              <span className={styles.paymentMethod}>Transferencia</span>
              <span className={styles.paymentMethod}>Mercado Pago</span>
            </span>
            <span className={styles.shippingInfo}>
              Envíos a todo México 🇲🇽
            </span> */}
            Ver&nbsp;<span className={styles.policiesLink} onClick={openPoliciesModal}>políticas de envios y devoluciones &#8599;</span>
          </div>

          <div className={styles.socialLinks}>
            <a href="https://www.tiktok.com/@el.padrino.reloje" download="contact.vcf" target="_blank" rel="noopener noreferrer" className={styles.headerLink}>
              <FontAwesomeIcon icon={faTiktok} className={styles.icon} />
              <span>Tiktok</span>
            </a>
            <a href="https://wa.me/528120771233" target="_blank" rel="noopener noreferrer" className={styles.headerLink}>
              <FontAwesomeIcon icon={faWhatsapp} className={styles.icon} />
              WhatsApp
            </a>
            <a href="tel:+528120771233" target="_blank" rel="noopener noreferrer" className={styles.headerLink}>
              <FontAwesomeIcon icon={faPhone} className={styles.icon} />
              Tel&eacute;fono
            </a>
            {
              tabs.find(tab => tab.active).name === 'Relojes' ? (
                <a href="https://www.instagram.com/elpadrino_relojero/" target="_blank" rel="noopener noreferrer" className={styles.headerLink}>
                  <FontAwesomeIcon icon={faInstagram} className={styles.icon} />
                  Instagram
                </a>
              ) : (
                <a href="https://www.instagram.com/elpadrino_accesorios/" target="_blank" rel="noopener noreferrer" className={styles.headerLink}>
                  <FontAwesomeIcon icon={faInstagram} className={styles.icon} />
                  Instagram
                </a>
              )
            }
            <span onClick={handleShare} className={styles.headerLink}>
              <FontAwesomeIcon icon={faShare} className={styles.icon} />
              Share
            </span>
          </div>

          {/* <figure>
        <h2>My Anthem:</h2> */}
          {/* <iframe
            allow="autoplay *; encrypted-media *; fullscreen *"
            frameBorder="0"
            height="150"
            style={{ width: '100%', maxWidth: '660px', overflow: 'hidden', background: 'transparent' }}
            sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation"
            src="https://embed.music.apple.com/mx/album/desenfocao/1596868386?i=1596868402&l=en-GB"
            title="Apple Music Player"
            className={styles.appleMusicIframe}
          ></iframe> */}

          {/* <figcaption>Song from Apple Music</figcaption>
      </figure> */}

          {/* <div className={styles.disclaimer}>
            <p className={styles.disclaimerText}>
              Here’s all my presence online.
              Tap down bellow to open it. */}
          {/* {t("LinkInBio.disclaimer")} */}
          {/* </p>
          </div> */}

          {/* <a href="#content" className={styles.skipLink}aria-label="Scroll Down to Content">Skip to Content</a> */}

          {/* <a href="/contact.vcf" download="contact.vcf" target="_blank" rel="noopener noreferrer" data-tooltip-id="global-tooltip" data-tooltip-content={t("SocialPath.email")} className={styles.saveContactBtn}> */}
          {/* <img src={contact} alt="Contact Icon" className={styles.icon} /> */}
          {/* <FontAwesomeIcon icon={faContactBook} className={styles.icon} />
            Save/Download Contact
          </a> */}
        </header>

        {/* select filter by watch Brand */}
        <div className={styles.filterAndOrderContainer}>
          {
            tabs.find(tab => tab.active).name === 'Relojes' && (
              <div className={styles.filterContainer}>
                <label htmlFor="filterSelect" className={styles.filterLabel}>Filtrar por:</label>
                <select id='filterSelect' name='filterSelect' className={styles.filterSelect} value={currentFilter} onChange={(e) => filterWatches(e.target.value)}>
                  <option value="all">Todos</option>
                  <option value="bestSeller">Más Vendidos</option>
                  <optgroup label="Marcas">
                    {/* Gets the brands, removes duplicates, and converts the Set (collection of unique values) into an array. */}
                    {
                      [...new Set(watchCatalog.map((watch) => watch.brand))].map((brand) => (
                        <option key={brand} value={brand}>{brand}</option>
                      ))
                    }
                  </optgroup>
                  {/* <optgroup label="Disponibilidad">
                    <option value="inStock">Disponibles</option>
                    <option value="outOfStock">Agotados</option>
                  </optgroup> */}

                </select>
              </div>
            )
          }
          {
            tabs.find(tab => tab.active).name === 'Accesorios' && (
              <div className={styles.filterContainer}>
                <label htmlFor="filterAccessorySelect" className={styles.filterLabel}>Filtrar por:</label>
                <select id='filterAccessorySelect' name='filterAccessorySelect' className={styles.filterSelect} value={currentAccessoryFilter} onChange={(e) => filterAccessories(e.target.value)}>
                  <option value="all">Todos</option>
                  <option value="bestSeller">Más Vendidos</option>
                  <optgroup label="Marcas">
                    {
                      [...new Set(accessoryCatalog.map((accessory) => accessory.brand))].map((brand) => (
                        <option key={brand} value={brand}>{brand}</option>
                      ))
                    }
                  </optgroup>
                  {/* <optgroup label="Disponibilidad">
                    <option value="inStock">Disponibles</option>
                    <option value="outOfStock">Agotados</option>
                  </optgroup> */}
                  {/* <optgroup label="Género">
                    <option value="isForMan">Para Hombre</option>
                    <option value="isForWoman">Para Mujer</option>
                  </optgroup> */}
                </select>
              </div>
            )
          }

          {/* select order by price */}

          {
            tabs.find(tab => tab.active).name === 'Relojes' && (
              <div className={styles.orderContainer}>
                <label htmlFor="orderSelect" className={styles.orderLabel}>Ordenar por precio:</label>
                <select id='orderSelect' name='orderSelect' className={styles.orderSelect} value={currentOrder} onChange={(e) => orderWatchesByPrice(e.target.value)}>
                  <option value="none">Ninguno</option>
                  <option value="asc">Menor a Mayor</option>
                  <option value="desc">Mayor a Menor</option>
                </select>
              </div>
            )
          }
          {
            tabs.find(tab => tab.active).name === 'Relojes' && (
              <div className={styles.orderContainer}>
                <label htmlFor="watchGenderSelect" className={styles.orderLabel}>Filtrar por género:</label>
                <select id='watchGenderSelect' name='watchGenderSelect' className={styles.orderSelect} value={currentWatchGenderFilter} onChange={(e) => filterWatchesByGender(e.target.value)}>
                  <option value="none">Ambos</option>
                  <option value="isForWoman">Mujer</option>
                  <option value="isForMan">Hombre</option>
                </select>
              </div>
            )
          }
          {
            tabs.find(tab => tab.active).name === 'Accesorios' && (
              <div className={styles.orderContainer}>
                <label htmlFor="orderAccessorySelect" className={styles.orderLabel}>Ordenar por precio:</label>
                <select id='orderAccessorySelect' name='orderAccessorySelect' className={styles.orderSelect} value={currentAccessoryOrder} onChange={(e) => orderAccessoriesByPrice(e.target.value)}>
                  <option value="none">Ninguno</option>
                  <option value="asc">Menor a Mayor</option>
                  <option value="desc">Mayor a Menor</option>
                </select>
              </div>
            )
          }

          {/* select order by gender */}

          {
            tabs.find(tab => tab.active).name === 'Accesorios' && (
              <div className={styles.orderContainer}>
                <label htmlFor="orderAccessoryGenderSelect" className={styles.orderLabel}>Ordenar por género:</label>
                <select id='orderAccessoryGenderSelect' name='orderAccessoryGenderSelect' className={styles.orderSelect} value={currentAccessoryGenderOrder} onChange={(e) => orderAccessoriesByGender(e.target.value)}>
                  <option value="none">Ambos</option>
                  <option value="isForMan">Para Hombre</option>
                  <option value="isForWoman">Para Mujer</option>
                </select>
              </div>
            )
          }
        </div>

        {/* search input */}
        <div className={styles.searchContainer}>
          <label htmlFor="searchInput" className={styles.searchLabel}>Buscar:</label>
          <input
            type="text"
            id='searchInput'
            name='searchInput'
            className={styles.searchInput}
            placeholder='Buscar nombre, descripción, precio...'
            value={activeTab.name === 'Relojes' ? searchTerm : accessorySearchTerm}
            onChange={(e) => activeTab.name === 'Relojes'
              ? searchWatches(e.target.value)
              : searchAccessories(e.target.value)}
          />
        </div>

        <div className={styles.showItemsContainer}>
          {
            tabs.find(tab => tab.active).name === 'Relojes' && (
              <>
                <label htmlFor="showItemsSelect" className={styles.showItemsLabel}>Mostrar: </label>
                <select id='showItemsSelect' name='showItemsSelect' className={styles.showItemsSelect} value={recordsPerPage} onChange={(e) => { showItemsPerPage(Number(e.target.value)); }}>
                  <option value={10}>10 Relojes</option>
                  <option value={20}>20 Relojes</option>
                  <option value={watchCatalog.length}>Todos los Relojes</option>
                </select>
                por página.
              </>

            )
          }
          {
            tabs.find(tab => tab.active).name === 'Accesorios' && (
              <>
                <label htmlFor="showAccessoryItemsSelect" className={styles.showItemsLabel}>Mostrar: </label>
                <select id='showAccessoryItemsSelect' name='showAccessoryItemsSelect' className={styles.showItemsSelect} value={recordsPerPage} onChange={(e) => { setRecordsPerPage(Number(e.target.value)); resetAccessories(); }}>
                  <option value={10}>10 Accesorios</option>
                  <option value={20}>20 Accesorios</option>
                  <option value={accessoryCatalog.length}>Todos los Accesorios</option>
                </select>
                por página.
              </>
            )
          }
        </div>

        {(
          activeTab.name === 'Relojes'
            ? currentFilter !== "all" || currentOrder !== "none" || currentWatchGenderFilter !== "none" || searchTerm.trim() !== ""
            : currentAccessoryFilter !== "all" || currentAccessoryOrder !== "none" || currentAccessoryGenderOrder !== "none" || accessorySearchTerm.trim() !== ""
        ) && (
            <div className={styles.resultsContainer}>
              <span>
                {activeTab.name === 'Relojes' ? (
                  <>Resultados: <span>{watches.length}</span> {" "}
                    {watches.length === 1 ? "reloj" : "relojes"} de{" "}<span>
                      {watchCatalog.length}</span> relojes en total.</>
                ) : (
                  <>Resultados: <span>{accessories.length}</span> {" "}
                    {accessories.length === 1 ? "accesorio" : "accesorios"} de{" "}<span>
                      {accessoryCatalog.length}</span> accesorios en total.</>
                )}
              </span>
            </div>
          )}

        {/* <div className={styles.searchContainer}>
          <input
            type="text"
            placeholder="Buscar relojes..."
            className={styles.searchInput}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div> */}

        {
          activeTab.name === 'Relojes' ? (
            <div className={styles.content}>
              {
                isOnDevelopment ? (
                  <div className={styles.developmentMessage}>
                    <p>
                      <span>Trabajando en el catálogo de relojes.</span>
                      <span>Muy pronto estará disponible.</span>
                    </p>
                  </div>
                ) : (
                  <>
                    {
                      loading ? (
                        <div className={styles.loading}>Cargando catálogo de relojes...</div>
                      ) : watchError ? (
                        <div className={styles.loading}>{watchError}</div>
                      ) : null
                    }

                    <div className={styles.cardsContainer}>
                      {pageValues.map((reloj) => (
                        <Card key={reloj.id} id={reloj.id} name={reloj.name} description={reloj.description} price={reloj.price} brand={reloj.brand} inStock={reloj.inStock} imageEndpoint="/api/getWatch" isForWoman={reloj.isForWoman} />
                      ))}
                    </div>
                  </>
                )
              }
            </div>
          ) : (
            <div className={styles.content}>
              {
                loadingAccessories ? (
                  <div className={styles.loading}>Cargando catálogo de accesorios...</div>
                ) : accessoryError ? (
                  <div className={styles.loading}>{accessoryError}</div>
                ) : null
              }

              <div className={styles.cardsContainer}>
                {pageValuesAccessories.map((accesorio) => (
                  <Card key={accesorio.id} id={accesorio.id} name={accesorio.name} description={accesorio.description} price={accesorio.price} brand={accesorio.brand} inStock={accesorio.inStock} imageEndpoint="/api/getAccessory" itemType="accessory" isForWoman={accesorio.isForWoman} />
                ))}
              </div>
            </div>
          )
        }

        <Modal ref={modalRef} />
        <ModalStories ref={referencesModalRef} />
        <ModalPolicies ref={modalPoliciesRef} />
      </div >

      <div className={styles.whatsAppButtonContainer}>
        <a className={styles.faWhatsappButton} href='https://wa.me/528120771233' target='_blank' rel="noopener noreferrer">
          <FontAwesomeIcon icon={faWhatsapp} className={styles.faWhatsappIcon} />
        </a>
        <span>Chatea con El Padrino</span>
      </div>

      {
        tabs.find(tab => tab.active).name === 'Relojes' && (
          /* total number of watches */
          <div className={styles.totalWatchesContainer}>
            <span>Total de relojes: <span>{watchCatalog.length}</span>.</span>

            <span>Mostrando <span>{pageValues.length}</span> en la página.</span>
          </div>
        )
      }
      {
        tabs.find(tab => tab.active).name === 'Accesorios' && (
          <div className={styles.totalWatchesContainer}>
            <span>Total de accesorios: <span>{accessoryCatalog.length}</span>.</span>

            <span>Mostrando <span>{pageValuesAccessories.length}</span> en la página.</span>
          </div>
        )
      }

      {activeTab.name === 'Relojes' ? (
        <PaginationButtons
          maxPage={maxPage}
          page={page}
          isDataGreaterThanPageSize={isDataGreaterThanPageSize}
          isFirstStep={isFirstStep}
          isLastStep={isLastStep}
          next={next}
          previous={previous}
          reset={reset}
          goTo={goTo}
        />
      ) : (
        <PaginationButtons
          maxPage={maxPageAccessories}
          page={pageAccessories}
          isDataGreaterThanPageSize={isDataGreaterThanPageSizeAccessories}
          isFirstStep={isFirstStepAccessories}
          isLastStep={isLastStepAccessories}
          next={nextAccessories}
          previous={previousAccessories}
          reset={resetAccessories}
          goTo={goToAccessories}
        />
      )}

      <footer className={styles.footer}>
        <span className={styles.footerText}>Copyright &#169; {new Date().getFullYear()}. El Padrino Relojero. Todos los derechos reservados.{/* </span> */}
          {/* <span className={styles.footerText}> */}</span>
        <span className={styles.footerText}>Desarrollado por <a href="https://www.nezastartup.com" target="_blank" rel="noopener noreferrer" className={styles.link}>Neza Startup <img src={nezaLogo} alt="Neza Logo" className={styles.icon} /> &#8599;</a></span>
      </footer>
    </>
  )
}

export default App
