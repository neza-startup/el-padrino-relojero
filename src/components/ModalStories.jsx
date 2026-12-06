import { faAngleLeft, faAngleRight, faXmark } from "@fortawesome/free-solid-svg-icons";
import { faInstagram } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import styles from "../styles/ModalStories.module.css";

const STORY_DURATION_MS = 5000;

const ModalStories = forwardRef((_, ref) => {
  const modalRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState({
    title: "",
    images: [],
    btn: "",
    instagramUrl: "",
    lastImageLink: "",
  });

  const closeModal = useCallback(() => {
    setIsOpen(false);
    modalRef.current?.close();
  }, []);

  useImperativeHandle(ref, () => ({
    open({ title, images = [], btn = "", instagramUrl = "https://www.instagram.com/elpadrino_relojero/", lastImageLink = "" }) {
      setContent({
        title,
        images: Array.isArray(images) ? images : [images],
        btn,
        instagramUrl,
        lastImageLink,
      });
      setActiveIndex(0);
      setIsOpen(true);
      if (!modalRef.current?.open) {
        modalRef.current?.showModal();
      }
    },
    close() {
      closeModal();
    },
  }), [closeModal]);

  useEffect(() => {
    if (!isOpen || content.images.length === 0) return;

    const timerId = window.setTimeout(() => {
      if (activeIndex === content.images.length - 1) {
        closeModal();
      } else {
        setActiveIndex((index) => index + 1);
      }
    }, STORY_DURATION_MS);

    return () => window.clearTimeout(timerId);
  }, [activeIndex, closeModal, content.images.length, isOpen]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!modalRef.current?.open) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setActiveIndex((index) => Math.max(index - 1, 0));
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setActiveIndex((index) => Math.min(index + 1, content.images.length - 1));
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [content.images.length]);

  const handleBackdropOutsideClick = (event) => {
    if (event.target === modalRef.current) {
      closeModal();
    }
  };

  return (
    <dialog
      ref={modalRef}
      className={styles.modal}
      onClick={handleBackdropOutsideClick}
      onClose={() => {
        setIsOpen(false);
      }}
      aria-label={content.title}
    >
      <div className={styles.storyProgress} aria-label="Progreso de historias">
        {content.images.map((_, index) => (
          <button
            key={index}
            type="button"
            className={`${styles.storySegment} ${index < activeIndex ? styles.completedSegment : ""}`}
            aria-label={`Ver historia ${index + 1}`}
            aria-current={index === activeIndex ? "step" : undefined}
            onClick={() => setActiveIndex(index)}
          >
            {index === activeIndex && (
              <span
                className={styles.activeProgress}
                style={{ animationDuration: `${STORY_DURATION_MS}ms` }}
              />
            )}
          </button>
        ))}
      </div>

      <header className={styles.storyHeader}>
        <div className={styles.storyHeaderInfo}>
          <h2>{content.title}</h2>
          <a
            href={content.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.instagramLink}
          >
            <FontAwesomeIcon icon={faInstagram} />
            <span>Ver más</span>
          </a>
        </div>
        <button
          type="button"
          className={styles.closeButton}
          aria-label={content.btn || "Cerrar"}
          onClick={closeModal}
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
      </header>

      <div className={styles.storyStage}>
        {content.images[activeIndex] && (
          content.lastImageLink && activeIndex === content.images.length - 1 ? (
            <a
              href={content.lastImageLink}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.storyImageLink}
            >
              <img
                src={content.images[activeIndex]}
                alt={`${content.title}, historia ${activeIndex + 1}`}
                className={styles.storyImage}
              />
            </a>
          ) : (
            <img
              src={content.images[activeIndex]}
              alt={`${content.title}, historia ${activeIndex + 1}`}
              className={styles.storyImage}
            />
          )
        )}
        {content.images.length > 1 && (
          <>
            <button
              type="button"
              className={`${styles.navigationButton} ${styles.previousButton}`}
              aria-label="Historia anterior"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((index) => Math.max(index - 1, 0))}
            >
              <span className={styles.navigationIcon}>
                <FontAwesomeIcon icon={faAngleLeft} />
              </span>
            </button>
            <button
              type="button"
              className={`${styles.navigationButton} ${styles.nextButton}`}
              aria-label="Siguiente historia"
              disabled={activeIndex === content.images.length - 1}
              onClick={() => setActiveIndex((index) => Math.min(index + 1, content.images.length - 1))}
            >
              <span className={styles.navigationIcon}>
                <FontAwesomeIcon icon={faAngleRight} />
              </span>
            </button>
          </>
        )}
      </div>
    </dialog>
  );
});

export default ModalStories;
