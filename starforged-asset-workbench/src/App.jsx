import { useEffect, useState } from 'react';
import { useImmer } from 'use-immer';
import { AssetContext, UpdateAssetContext } from 'src/services/AssetContext.js';
import { placeholderAsset } from 'src/assets/data/placeholderAsset.ts';
import Header from 'src/components/Header';
import Preview from 'src/components/Preview';
import Form from 'src/components/Form';
import DeckSheet from 'src/components/DeckSheet';
import Footer from 'src/components/Footer';

const ASSET_STORAGE_KEY = 'currentAsset';
const DECK_STORAGE_KEY = 'starforged_asset_deck_v1';
const MAX_DECK_CARDS = 9;

function cloneAsset(value) {
    return JSON.parse(JSON.stringify(value));
}

function createBlankAsset() {
    const blank = cloneAsset(placeholderAsset);
    blank.title = '';
    blank.description = '';
    blank.image = { path: '', size: 100 };
    blank.numericalTrack = { isChecked: false, maxNumber: 1 };
    blank.textTrack = { isChecked: false, text: '' };
    blank.additionalFields = [
        { id: 0, isChecked: false, text: 'NOME' },
        { id: 1, isChecked: false, text: 'CAMPO' },
    ];
    blank.upgrades = [
        { id: 0, isChecked: true, text: '', isDisplayed: true },
        { id: 1, isChecked: false, text: '', isDisplayed: true },
        { id: 2, isChecked: false, text: '', isDisplayed: true },
    ];
    return blank;
}

function loadAssetFromLocalStorage() {
    try {
        const currentAsset = localStorage.getItem(ASSET_STORAGE_KEY);
        if (currentAsset) {
            return JSON.parse(currentAsset);
        }
    } catch {
        // Fallback to default asset if stored data is corrupted
    }
    return cloneAsset(placeholderAsset);
}

function loadDeckFromLocalStorage() {
    try {
        const raw = localStorage.getItem(DECK_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                return parsed.slice(0, MAX_DECK_CARDS);
            }
        }
    } catch {
        // Fallback to empty deck
    }
    return [];
}

function App() {
    const [asset, updateAsset] = useImmer(loadAssetFromLocalStorage);
    const [deck, setDeck] = useState(loadDeckFromLocalStorage);
    const [editingDeckIdx, setEditingDeckIdx] = useState(null);
    const [storageError, setStorageError] = useState(false);

    useEffect(() => {
        try {
            localStorage.setItem(ASSET_STORAGE_KEY, JSON.stringify(asset));
            setStorageError(false);
        } catch {
            setStorageError(true);
        }
    }, [asset]);

    useEffect(() => {
        try {
            localStorage.setItem(DECK_STORAGE_KEY, JSON.stringify(deck));
            setStorageError(false);
        } catch {
            setStorageError(true);
        }
    }, [deck]);

    function handleAddToDeck() {
        if (deck.length >= MAX_DECK_CARDS) {
            alert(`A prancha já atingiu o limite de ${MAX_DECK_CARDS} cartas.`);
            return;
        }
        setDeck((prev) => [...prev, cloneAsset(asset)]);
        setEditingDeckIdx(null);
    }

    function handleUpdateDeckCard() {
        if (editingDeckIdx === null || editingDeckIdx >= deck.length) return;
        setDeck((prev) =>
            prev.map((card, idx) => (idx === editingDeckIdx ? cloneAsset(asset) : card))
        );
        setEditingDeckIdx(null);
    }

    function handleCancelDeckEdit() {
        setEditingDeckIdx(null);
    }

    function handleResetAsset() {
        if (window.confirm('Limpar os campos da bancada para criar uma nova carta em branco?')) {
            updateAsset(() => createBlankAsset());
            setEditingDeckIdx(null);
        }
    }

    function handleEditDeckCard(idx) {
        const target = deck[idx];
        if (!target) return;
        updateAsset(() => cloneAsset(target));
        setEditingDeckIdx(idx);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function handleMoveDeckCard(idx, dir) {
        const targetIdx = idx + dir;
        if (targetIdx < 0 || targetIdx >= deck.length) return;

        setDeck((prev) => {
            const next = [...prev];
            const [moved] = next.splice(idx, 1);
            next.splice(targetIdx, 0, moved);
            return next;
        });

        setEditingDeckIdx((prevIdx) => {
            if (prevIdx === idx) return targetIdx;
            if (prevIdx === targetIdx) return idx;
            return prevIdx;
        });
    }

    function handleDuplicateDeckCard(idx) {
        if (deck.length >= MAX_DECK_CARDS) return;
        const target = deck[idx];
        if (!target) return;
        setDeck((prev) => {
            const next = [...prev];
            next.splice(idx + 1, 0, cloneAsset(target));
            return next;
        });
    }

    function handleRemoveDeckCard(idx) {
        setDeck((prev) => prev.filter((_, i) => i !== idx));
        setEditingDeckIdx((prevIdx) => {
            if (prevIdx === null) return null;
            if (prevIdx === idx) return null;
            if (prevIdx > idx) return prevIdx - 1;
            return prevIdx;
        });
    }

    function handleClearDeck() {
        if (deck.length === 0) return;
        if (window.confirm('Remover todas as cartas da prancha?')) {
            setDeck([]);
            setEditingDeckIdx(null);
        }
    }

    function handleImportMany(importedAssets) {
        setDeck((prev) => {
            const available = MAX_DECK_CARDS - prev.length;
            if (available <= 0) {
                alert(`A prancha já está cheia (${MAX_DECK_CARDS}/${MAX_DECK_CARDS} cartas).`);
                return prev;
            }
            const toAdd = importedAssets.slice(0, available).map(cloneAsset);
            if (importedAssets.length > available) {
                alert(
                    `Apenas ${available} carta(s) couberam na prancha (limite de ${MAX_DECK_CARDS} por folha).`
                );
            }
            return [...prev, ...toAdd];
        });
    }

    return (
        <div className="wrapper">
            <div className="main-container">
                <Header />

                {storageError && (
                    <div className="storage-warning no-print" role="alert">
                        <span>
                            O armazenamento local do navegador atingiu o limite (provavelmente por imagens muito grandes). Use <strong>Salvar Prancha (.json)</strong> para não perder suas cartas ao recarregar.
                        </span>
                        <button
                            type="button"
                            className="deck-mini-btn"
                            onClick={() => setStorageError(false)}>
                            Fechar
                        </button>
                    </div>
                )}

                <main>
                    <AssetContext.Provider value={asset}>
                        <UpdateAssetContext.Provider value={updateAsset}>
                            <Preview
                                deckCount={deck.length}
                                maxDeck={MAX_DECK_CARDS}
                                editingDeckIdx={editingDeckIdx}
                                onAddToDeck={handleAddToDeck}
                                onUpdateDeckCard={handleUpdateDeckCard}
                                onCancelDeckEdit={handleCancelDeckEdit}
                                onResetAsset={handleResetAsset}
                            />
                        </UpdateAssetContext.Provider>
                    </AssetContext.Provider>

                    <AssetContext.Provider value={asset}>
                        <UpdateAssetContext.Provider value={updateAsset}>
                            <Form />
                        </UpdateAssetContext.Provider>
                    </AssetContext.Provider>
                </main>

                <DeckSheet
                    deck={deck}
                    maxDeck={MAX_DECK_CARDS}
                    editingDeckIdx={editingDeckIdx}
                    onEditCard={handleEditDeckCard}
                    onMoveCard={handleMoveDeckCard}
                    onDuplicateCard={handleDuplicateDeckCard}
                    onRemoveCard={handleRemoveDeckCard}
                    onClearDeck={handleClearDeck}
                    onImportMany={handleImportMany}
                />
            </div>

            <Footer />
        </div>
    );
}

export default App;
