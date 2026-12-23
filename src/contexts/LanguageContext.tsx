
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";

import { Languages, X, Search, Check } from "lucide-react";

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
    const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);

    if (!match) return null;

    try {
        const value = decodeURIComponent(match[1]);
        const language = value.match(/^\/en\/(.+)$/)?.[1];
        return language || null;
    } catch {
        return null;
    }
}

function getInitialLanguage(): string {
    try {
        return getGoogleLanguage() ||
            localStorage.getItem(STORAGE_KEY) ||
            "en";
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
    document.cookie =
        "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";

    document.cookie =
        `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${window.location.hostname}`;
}

export function LanguageProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [language, updateLanguage] =
        useState<string>(getInitialLanguage);

    const [translationError, setTranslationError] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [languages, setLanguages] = useState<LanguageOption[]>([
        { code: "en", name: "English" },
    ]);

    // Change language using Google's existing selector.
    const setLanguage = useCallback((nextLanguage: string) => {
        const googleSelect = document.querySelector<HTMLSelectElement>(
            "#google_translate_element select.goog-te-combo"
        );

        if (nextLanguage === "en") {
            saveLanguage("en");
            updateLanguage("en");
            setDialogOpen(false);

            if (googleSelect) {
                googleSelect.value = "en";
                googleSelect.dispatchEvent(new Event("change"));
            } else {
                clearGoogleCookie();
                window.location.reload();
            }

            return;
        }

        if (!googleSelect) {
            console.warn("Google Translate selector is not ready.");
            return;
        }

        googleSelect.value = nextLanguage;
        googleSelect.dispatchEvent(new Event("change"));

        saveLanguage(nextLanguage);
        updateLanguage(nextLanguage);
        setDialogOpen(false);
        setSearch("");
    }, []);

    // Initialize Google's language selector.
    useEffect(() => {
        let cancelled = false;

        const initializeGoogleTranslate = () => {
            if (cancelled || !window.google?.translate) return;

            const mount = document.getElementById(
                "google_translate_element"
            );

            if (!mount || mount.dataset.initialized === "true") return;

            mount.dataset.initialized = "true";

            try {
                const TranslateElement = window.google?.translate?.TranslateElement;

                if (typeof TranslateElement !== "function") {
                    mount.dataset.initialized = "false";
                    return;
                }

                new TranslateElement(
                    {
                        pageLanguage: "en",
                        autoDisplay: false,
                    },
                    "google_translate_element"
                );

                setTranslationError(false);
            } catch (error) {
                console.error("Google Translate initialization failed:", error);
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
                    if (!cancelled) setTranslationError(true);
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

    // Read Google's available languages.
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

    // Synchronize language state with Google Translate.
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

    // Lock background scrolling while dialog is open.
    useEffect(() => {
        if (!dialogOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") setDialogOpen(false);
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleEscape);
        };
    }, [dialogOpen]);

    // Search languages.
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
                isTranslating: false,
                translationError,
            }}
        >
            <>

                {/* Floating language selector */}
                <div
                    className="google-translate-floating"
                    data-no-translate
                    translate="no"
                >
                    <Languages size={18} />

                    <button
                        type="button"
                        className="language-open-button"
                        onClick={() => {
                            setSearch("");
                            setDialogOpen(true);
                        }}
                    >
                        {languages.find((item) => item.code === language)?.name ||
                            "Choose Language"}
                    </button>

                    {/* Google Translate runs in the background */}
                    <div id="google_translate_element" />
                </div>

                {/* Full-screen language dialog */}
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
                                        Select your preferred language to explore our website.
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
                                    onChange={(event) => setSearch(event.target.value)}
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
                                        className={`language-option ${language === item.code ? "active" : ""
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
