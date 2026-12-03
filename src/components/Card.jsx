import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { faAngleLeft, faAngleRight, faShare } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useCallback, useEffect, useRef, useState } from "react";
import Modal from '../components/ModalGallery';
import styles from "../styles/Card.module.css";

/* Cache for storing loaded images */
const imagesCache = new Map();

const formatPrice = (price) => {
  const numericPrice = Number(String(price ?? "").replace(/[$,\s]/g, ""));

  if (!Number.isFinite(numericPrice)) {
    return String(price ?? "");
  }

  return new Intl.NumberFormat("es-MX", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(numericPrice);
};

const Card = ({ id, name, description, price, brand, imageEndpoint, itemType = 'watch', isForWoman }) => {
  const imageCacheKey = `${imageEndpoint}/${id}`;
  const [images, setImages] = useState(() => imagesCache.get(imageCacheKey) ?? []);
  const formattedPrice = formatPrice(price);

  useEffect(() => {
    const cachedImages = imagesCache.get(imageCacheKey);
    if (cachedImages) {
      return;
    }

    const controller = new AbortController();

    fetch(imageCacheKey, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }
        return response.json();
      })
      .then((item) => {
        const loadedImages = Array.isArray(item?.images) ? item.images : [];
        imagesCache.set(imageCacheKey, loadedImages);
        setImages(loadedImages);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          console.error('Error loading card images:', error);
        }
      });

    return () => controller.abort();
  }, [imageCacheKey]);

  const hashPrefix = itemType === 'accessory' ? '#accessory-' : '#watch-';
  const elementPrefix = itemType === 'accessory' ? 'accessory-' : 'watch-';
  const tabName = itemType === 'accessory' ? 'Accesorios' : 'Relojes';
  const itemLabel = itemType === 'accessory' ? 'accesorio' : 'reloj';
  const isHighlighted = window.location.hash === `${hashPrefix}${id}`;
  const itemLink = `${window.location.origin}${window.location.pathname}?tab=${tabName}${hashPrefix}${id}`;
  const whatsappUrl = `https://wa.me/528120771233?text=${encodeURIComponent(
    `Hola, estoy interesado en el ${itemLabel} ${brand} ${name}\n${itemLink}`
  )}`;

  const handleShare = () => {
    const url = `${window.location.origin}${window.location.pathname}?tab=${tabName}${hashPrefix}${id}`;

    const shareData = {
      title: 'El Padrino Relojero',
      text: `¡Mira este ${itemLabel}! ${name} por $${formattedPrice}`,
      url/* : window.location.href, */
    };

    if (navigator.share) {
      navigator.share(shareData)
        .then(() => console.log('Contenido compartido exitosamente'))
        .catch((error) => console.error('Error al compartir:', error));
    } else {
      /* navigator.clipboard.writeText(url);
      alert('Enlace copiado al portapapeles.'); */
      alert('La función de compartir no está disponible en este navegador.');
    }
  };

  const [currentIndex, setCurrentIndex] = useState(0);

  /* const handleLeft = () => {
    setCurrentIndex((prevIndex) => (prevIndex === 0 ? image.length - 1 : prevIndex - 1));
  }

  const handleRight = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex === image.length - 1 ? 0 : prevIndex + 1));
  }, [image.length]); */

  /** @note left, middle and right images */
  /* const getVisibleImages = () => {
    return [
      image[(currentIndex - 1 + image.length) % image.length],
      image[currentIndex],
      image[(currentIndex + 1) % image.length]
    ];
  }; */

  const sliderRef = useRef(null);

  const goToImage = useCallback((index) => {
    const nextIndex = (index + images.length) % images.length;
    const slider = sliderRef.current;

    slider?.scrollTo({
      left: nextIndex * slider.clientWidth,
      behavior: "smooth",
    });

    setCurrentIndex(nextIndex);
  }, [images.length]);

  const handleLeft = () => goToImage(currentIndex - 1);
  const handleRight = () => goToImage(currentIndex + 1);

  const handleScroll = (event) => {
    const { scrollLeft, clientWidth } = event.currentTarget;
    setCurrentIndex(Math.round(scrollLeft / clientWidth));
  };

  const touchStartX = useRef(0);

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    const touchEndX = event.changedTouches[0].clientX;
    const distance = touchEndX - touchStartX.current;

    // Evita activar un cambio por un toque pequeño
    if (Math.abs(distance) < 50) return;

    if (distance > 0) {
      handleLeft(); // Deslizar hacia la derecha: imagen anterior
    } else {
      handleRight(); // Deslizar hacia la izquierda: imagen siguiente
    }
  };

  const modalRef = useRef(null);

  const openModalGallery = () => {
    modalRef.current?.open({
      title: `Galería de ${name}`,
      images,
      message: description,
      btn: "Cerrar",
    });
  };

  /* is available */
  // const isAvailable = inStock ? "Disponible" : "Agotado";

  return (
    <div className={`${styles.card} ${isHighlighted ? styles.highlighted : ''
      }`}
      id={`${elementPrefix}${id}`}>
      {/* <p>{description}</p> */}
      <h5>{brand}</h5>
      <h4>{name}</h4>
      {(itemType === 'accessory' || (itemType === 'watch' && isForWoman)) && (
        <span className={styles.genderBadge}>{isForWoman ? "M" : "H"}</span>
      )}
      <figure className={styles.figure}>
        <div className={styles.imageContainer} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
          <button className={styles.left} onClick={handleLeft} aria-label="Imagen anterior">
            <FontAwesomeIcon icon={faAngleLeft} />
          </button>
          {/* {
            getVisibleImages()image.map((imgSrc, index) => (
            <img key={index} src={imgSrc} alt={`${name} Badge ${index + 1}`} className={styles.image} />
          ))
          } */}

          <div className={styles.slider} ref={sliderRef} onScroll={handleScroll}>
            {images.map((imgSrc, index) => (
              <img key={index} src={imgSrc} alt={`${name} ${index + 1}`} className={styles.image} onClick={openModalGallery} />
            ))}
          </div>

          {/* <img src={image[currentIndex]} alt={name} /> */}
          {/* <img src={image} alt={name} /> */}
          <button className={styles.right} onClick={handleRight} aria-label="Imagen siguiente">
            <FontAwesomeIcon icon={faAngleRight} />
          </button>
          <div className={styles.dotsContainer}>
            {
              images.map((_, index) => (
                <span
                  key={index}
                  className={`${styles.dot} ${index === currentIndex ? styles.active : styles.inactive
                    }`}
                  /* onClick={handleDotClick.bind(null, index)} */
                  onClick={() => goToImage(index)}
                  aria-label={`Ir a la imagen ${index + 1}`}
                >
                </span>
              ))
            }
          </div>
        </div>
        <figcaption className={styles.price}>${formattedPrice} MXN</figcaption>
      </figure>
      {/* description */}

      {/* <span className={`${styles.availability} ${inStock ? styles.available : styles.unavailable}`}>
        {isAvailable}
      </span> */}

      {/* <p className={styles.description}>
        {description}
      </p> */}

      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
        <FontAwesomeIcon icon={faWhatsapp} className={styles.icon} />
        ¡Lo quiero!
      </a>
      <button className={styles.shareButton} onClick={handleShare}>
        <FontAwesomeIcon icon={faShare} className={styles.icon} />
        Compartir
      </button>
      <Modal ref={modalRef} />
    </div>
  );
};

export default Card;
