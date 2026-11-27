import { useContext } from 'react';
import { Updater } from 'use-immer';
import { AssetContext, UpdateAssetContext } from 'src/services/AssetContext.js';
import Asset from 'src/types/Asset';

const MAX_ICON_PX = 256;

function readFileAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.onerror = () => reject(new Error('Falha ao ler o arquivo de imagem.'));
        reader.readAsDataURL(file);
    });
}

function downscaleRasterDataUrl(dataUrl: string, mimeType: string): Promise<string> {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const maxSide = Math.max(img.width, img.height);
            if (!maxSide || maxSide <= MAX_ICON_PX) {
                resolve(dataUrl);
                return;
            }
            const scale = MAX_ICON_PX / maxSide;
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                resolve(dataUrl);
                return;
            }
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const outputType = mimeType === 'image/jpeg' ? 'image/jpeg' : 'image/png';
            resolve(canvas.toDataURL(outputType, outputType === 'image/jpeg' ? 0.9 : undefined));
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
    });
}

export default function ImagePathInput() {
    const asset: Asset = useContext(AssetContext);
    const updateAsset: Updater<Asset> = useContext(UpdateAssetContext);

    async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;

        try {
            const rawDataUrl = await readFileAsDataUrl(file);
            const optimizedUrl =
                file.type === 'image/svg+xml'
                    ? rawDataUrl
                    : await downscaleRasterDataUrl(rawDataUrl, file.type);

            updateAsset((draft) => {
                draft.image.path = optimizedUrl;
            });
        } catch {
            alert('Não foi possível carregar a imagem selecionada.');
        }
    }

    function handleResetIcon() {
        updateAsset((draft) => {
            draft.image.path = '';
            draft.image.size = 100;
        });
    }

    return (
        <div>
            <label htmlFor="assetImage">Imagem (Ícone)</label>
            <div className="image-input-row">
                <input
                    type="file"
                    name="assetImage"
                    id="assetImage"
                    accept="image/png, image/jpeg, image/svg+xml"
                    onChange={handleFileChange}
                />
                {asset.image.path && (
                    <button
                        type="button"
                        className="deck-mini-btn"
                        onClick={handleResetIcon}>
                        Restaurar padrão
                    </button>
                )}
            </div>
        </div>
    );
}
