
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";

import { Languages, X, Search, Check, Sparkles } from "lucide-react";

export type Language = string;

type LanguageOption = {
    code: string;
    name: string;
};

type LanguageContextType = {
    language: Language;
    setLanguage: (language: string) => void;
    isTranslating: boolean;
    translationError: boolean;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

const STORAGE_KEY = "shreem-language";

declare global {
    interface Window {
        googleTranslateElementInit?: () => void;
        google?: {
            translate?: {
                TranslateElement: new (
                    options: {
                        pageLanguage: string;
                        autoDisplay: boolean;
                    },
                    elementId: string
                ) => unknown;
            };
        };
    }
}

function getGoogleLanguage(): string | null {
    if (typeof document === "undefined") return null;

    const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);

    if (!match) return null;

    try {
        const value = decodeURIComponent(match[1]);
        return value.match(/^\/en\/(.+)$/)?.[1] || null;
    } catch {
        return null;
    }
}

function getInitialLanguage(): string {
    if (typeof window === "undefined") return "en";

    try {
        return (
            getGoogleLanguage() ||
            localStorage.getItem(STORAGE_KEY) ||
            "en"
        );
    } catch {
        return getGoogleLanguage() || "en";
    }
}

function saveLanguage(language: string) {
    try {
        localStorage.setItem(STORAGE_KEY, language);
    } catch {
        // Storage is optional.
    }
}

function clearGoogleCookie() {
    const hostname = window.location.hostname;

    const domains = ["", hostname, `.${hostname}`];

    domains.forEach((domain) => {
        const domainPart = domain ? `; domain=${domain}` : "";

        document.cookie =
            `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainPart}`;
    });

    saveLanguage("en");
}

export function LanguageProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [language, updateLanguage] = useState<string>(getInitialLanguage);

    const [translationError, setTranslationError] = useState(false);
    const [isTranslating, setIsTranslating] = useState(false);

    const [targetLanguage, setTargetLanguage] = useState(
        "the selected language"
    );

    const [dialogOpen, setDialogOpen] = useState(false);
    const [search, setSearch] = useState("");

    const translationTimer = useRef<ReturnType<typeof setTimeout> | null>(
        null
    );

    const [languages, setLanguages] = useState<LanguageOption[]>([
        { code: "en", name: "English" },
    ]);

    const selectedLanguageName = useMemo(() => {
        return (
            languages.find((item) => item.code === targetLanguage)?.name ||
            "the selected language"
        );
    }, [languages, targetLanguage]);

    const stopTranslationTimer = useCallback(() => {
        if (translationTimer.current) {
            window.clearTimeout(translationTimer.current);
            translationTimer.current = null;
        }
    }, []);

    // Apply selected language with a full-screen transition.
    const setLanguage = useCallback(
        (nextLanguage: string) => {
            if (isTranslating) return;

            setTargetLanguage(nextLanguage);
            setTranslationError(false);
            setDialogOpen(false);
            setSearch("");
            setIsTranslating(true);

            if (translationTimer.current) {
                window.clearTimeout(translationTimer.current);
                translationTimer.current = null;
            }

            // Return website to its original English version.
            if (nextLanguage === "en") {
                clearGoogleCookie();
                updateLanguage("en");

                translationTimer.current = window.setTimeout(() => {
                    window.location.reload();
                }, 900);

                return;
            }

            const googleSelect = document.querySelector<HTMLSelectElement>(
                "#google_translate_element select.goog-te-combo"
            );

            if (!googleSelect) {
                setTranslationError(true);
                setIsTranslating(false);
                return;
            }

            googleSelect.value = nextLanguage;

            googleSelect.dispatchEvent(
                new Event("change", { bubbles: true })
            );

            saveLanguage(nextLanguage);
            updateLanguage(nextLanguage);

            // Keep the transition visible while Google applies translation.
            translationTimer.current = window.setTimeout(() => {
                setIsTranslating(false);
                translationTimer.current = null;
            }, 2600);
        },
        [isTranslating]
    );

    // Initialize Google Translate.
    useEffect(() => {
        let cancelled = false;

        const initializeGoogleTranslate = () => {
            if (cancelled || !window.google?.translate) return;

            const mount = document.getElementById(
                "google_translate_element"
            );

            if (!mount || mount.dataset.initialized === "true") return;

            try {
                const TranslateElement =
                    window.google.translate.TranslateElement;

                new TranslateElement(
                    {
                        pageLanguage: "en",
                        autoDisplay: false,
                    },
                    "google_translate_element"
                );

                mount.dataset.initialized = "true";
                setTranslationError(false);
            } catch (error) {
                console.error(
                    "Google Translate initialization failed:",
                    error
                );

                mount.dataset.initialized = "false";
                setTranslationError(true);
            }
        };

        window.googleTranslateElementInit = initializeGoogleTranslate;

        if (window.google?.translate) {
            initializeGoogleTranslate();
        } else {
            let script = document.getElementById(
                "google-translate-script"
            ) as HTMLScriptElement | null;

            if (!script) {
                script = document.createElement("script");

                script.id = "google-translate-script";

                script.src =
                    "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";

                script.async = true;

                script.onerror = () => {
                    if (!cancelled) {
                        setTranslationError(true);
                    }
                };

                document.body.appendChild(script);
            } else {
                script.addEventListener("load", initializeGoogleTranslate);
            }
        }

        return () => {
            cancelled = true;
        };
    }, []);

    // Read available Google Translate languages.
    useEffect(() => {
        const updateLanguages = () => {
            const select = document.querySelector<HTMLSelectElement>(
                "#google_translate_element select.goog-te-combo"
            );

            if (!select) return;

            const available = Array.from(select.options)
                .filter((option) => option.value && option.text.trim())
                .map((option) => ({
                    code: option.value,
                    name: option.text.trim(),
                }));

            if (available.length > 0) {
                setLanguages([
                    { code: "en", name: "English" },
                    ...available.filter((item) => item.code !== "en"),
                ]);
            }
        };

        updateLanguages();

        const interval = window.setInterval(updateLanguages, 1000);

        return () => window.clearInterval(interval);
    }, []);

    // Keep React state synchronized with Google's translation cookie.
    useEffect(() => {
        let previousCookieLanguage = getGoogleLanguage();

        const syncLanguage = () => {
            const cookieLanguage = getGoogleLanguage();

            if (cookieLanguage) {
                previousCookieLanguage = cookieLanguage;

                if (cookieLanguage !== language) {
                    updateLanguage(cookieLanguage);
                    saveLanguage(cookieLanguage);
                }

                return;
            }

            if (previousCookieLanguage) {
                previousCookieLanguage = null;
                updateLanguage("en");
                saveLanguage("en");
            }
        };

        const interval = window.setInterval(syncLanguage, 500);

        return () => window.clearInterval(interval);
    }, [language]);

    // Set document language and direction.
    useEffect(() => {
        document.documentElement.lang = language;

        document.documentElement.dir =
            language === "ar" ? "rtl" : "ltr";
    }, [language]);

    // Lock background scrolling during dialog or translation transition.
    useEffect(() => {
        if (!dialogOpen && !isTranslating) return;

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape" && dialogOpen && !isTranslating) {
                setDialogOpen(false);
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleEscape);
        };
    }, [dialogOpen, isTranslating]);

    // Clean up transition timer.
    useEffect(() => {
        return () => stopTranslationTimer();
    }, [stopTranslationTimer]);

    // Filter languages.
    const filteredLanguages = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return languages;

        return languages.filter(
            (item) =>
                item.name.toLowerCase().includes(query) ||
                item.code.toLowerCase().includes(query)
        );
    }, [languages, search]);

    return (
        <LanguageContext.Provider
            value={{
                language,
                setLanguage,
                isTranslating,
                translationError,
            }}
        >
            <>
                {/* Floating language widget */}
                <div
                    className="google-translate-floating"
                    data-no-translate
                    translate="no"
                >
                    <div className="language-popup">
                        <div className="language-card">
                            <div className="language-card-header">
                                <Languages size={19} />
                                <span>Select Language</span>
                            </div>

                            <div className="language-card-current">
                                Current language:{" "}
                                <strong>
                                    {languages.find(
                                        (item) => item.code === language
                                    )?.name || "English"}
                                </strong>
                            </div>

                            <button
                                type="button"
                                className="language-card-button"
                                onClick={() => {
                                    setSearch("");
                                    setDialogOpen(true);
                                }}
                            >
                                <span>Change Language</span>
                                <span>→</span>
                            </button>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="language-open-button"
                        onClick={() => {
                            setSearch("");
                            setDialogOpen(true);
                        }}
                        aria-label="Choose website language"
                    >
                        <Languages size={23} />
                    </button>
                </div>

                {/* Google Translate engine */}
                <div
                    id="google_translate_element"
                    data-no-translate
                />

                {/* Language selection dialog */}
                {dialogOpen && (
                    <div
                        className="language-dialog-overlay"
                        translate="no"
                        onClick={() => setDialogOpen(false)}
                    >
                        <section
                            className="language-dialog"
                            translate="no"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="language-dialog-title"
                            onClick={(event) => event.stopPropagation()}
                        >
                            <header className="language-dialog-header">
                                <div>
                                    <span className="language-dialog-eyebrow">
                                        SHREEM SOLUTIONS
                                    </span>

                                    <h2 id="language-dialog-title">
                                        Choose your language
                                    </h2>

                                    <p>
                                        Select your preferred language to
                                        explore our website.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="language-close-button"
                                    onClick={() => setDialogOpen(false)}
                                    aria-label="Close language selector"
                                >
                                    <X size={22} />
                                </button>
                            </header>

                            <div className="language-search">
                                <Search size={19} />

                                <input
                                    type="search"
                                    placeholder="Search languages..."
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    autoFocus
                                />
                            </div>

                            <div className="language-dialog-count">
                                {filteredLanguages.length} languages available
                            </div>

                            <div className="language-options">
                                {filteredLanguages.map((item) => (
                                    <button
                                        type="button"
                                        key={item.code}
                                        className={`language-option ${
                                            language === item.code
                                                ? "active"
                                                : ""
                                        }`}
                                        onClick={() => setLanguage(item.code)}
                                    >
                                        <span>{item.name}</span>

                                        {language === item.code && (
                                            <Check size={19} />
                                        )}
                                    </button>
                                ))}

                                {filteredLanguages.length === 0 && (
                                    <div className="language-empty">
                                        No matching languages found.
                                    </div>
                                )}
                            </div>

                            <footer className="language-dialog-footer">
                                Translation provided by Google Translate.
                            </footer>
                        </section>
                    </div>
                )}

                {/* FULL-SCREEN TRANSLATION ANIMATION */}
                {isTranslating && (
                    <div
                        className="translation-transition"
                        data-no-translate
                        translate="no"
                        role="status"
                        aria-live="polite"
                    >
                        <div className="translation-transition-content">
                            <div className="translation-icon-wrap">
                                <div className="translation-icon-ring" />

                                <div className="translation-icon">
                                    <Languages
                                        size={34}
                                        strokeWidth={1.7}
                                    />
                                </div>

                                <Sparkles
                                    className="translation-sparkle"
                                    size={21}
                                />
                            </div>

                            <span className="translation-eyebrow">
                                SHREEM SOLUTIONS
                            </span>

                            <h2>Changing your language</h2>

                            <p>
                                Preparing your website in{" "}
                                <strong>{selectedLanguageName}</strong>
                            </p>

                            <div className="translation-progress">
                                <span />
                            </div>

                            <span className="translation-caption">
                                Translating website...
                            </span>
                        </div>
                    </div>
                )}

                {children}
            </>
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);

    if (!context) {
        throw new Error(
            "useLanguage must be used inside LanguageProvider"
        );
    }

    return context;
}
