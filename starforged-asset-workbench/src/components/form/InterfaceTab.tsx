import { useContext } from 'react';
import { Updater } from 'use-immer';
import { UpdateAssetContext, AssetContext } from 'src/services/AssetContext.js';
import ImagePathInput from 'src/components/form/ImagePathInput';
import Asset from 'src/types/Asset';
import TypeInputs from 'src/components/form/TypeInputs';

export default function InterfaceTab({ tab }: { tab: string }) {
    const updateAsset: Updater<Asset> = useContext(UpdateAssetContext);
    const asset: Asset = useContext(AssetContext);

    function getAdditionalFieldInputs() {
        const inputs = [];

        for (let i = 0; i < 2; i++) {
            inputs.push(
                <div key={i}>
                    <label htmlFor={`AdditionalFieldCheck${i}`}>Campo adicional {i + 1}</label>
                    <input
                        type="checkbox"
                        name={`AdditionalFieldCheck${i}`}
                        id={`AdditionalFieldCheck${i}`}
                        checked={asset.additionalFields[i].isChecked}
                        onChange={(e) =>
                            updateAsset((draft) => {
                                draft.additionalFields[i].isChecked = e.target.checked;
                            })
                        }
                    />
                    <input
                        type="text"
                        name={`AdditionalFieldField${i}`}
                        id={`AdditionalFieldField${i}`}
                        aria-label={`Texto do campo adicional ${i + 1}`}
                        value={asset.additionalFields[i].text}
                        onChange={(e) =>
                            updateAsset((draft) => {
                                draft.additionalFields[i].text = e.target.value;
                            })
                        }
                    />
                </div>
            );
        }

        return inputs;
    }

    return (
        <fieldset className={tab === 'interface' ? 'visible' : undefined}>
            <legend hidden>Interface</legend>

            <div className="fieldgroup">
                <ImagePathInput />

                <div>
                    <label htmlFor="assetImageSize">Tamanho da Imagem ({asset.image.size}px)</label>
                    <input
                        type="range"
                        name="assetImageSize"
                        id="assetImageSize"
                        className="number-range"
                        min={30}
                        max={180}
                        step={2}
                        value={asset.image.size}
                        onChange={(e) => {
                            updateAsset((draft) => {
                                draft.image.size = Number(e.target.value);
                            });
                        }}
                    />
                </div>
            </div>

            <div className="fieldgroup">
                <div>
                    <label htmlFor="assetTitle">Título</label>
                    <input
                        type="text"
                        name="assetTitle"
                        id="assetTitle"
                        value={asset.title}
                        onChange={(e) =>
                            updateAsset((draft) => {
                                draft.title = e.target.value;
                            })
                        }
                    />
                </div>

                <div>
                    <label htmlFor="assetDescription">Descrição</label>
                    <input
                        type="text"
                        name="assetDescription"
                        id="assetDescription"
                        value={asset.description}
                        onChange={(e) =>
                            updateAsset((draft) => {
                                draft.description = e.target.value;
                            })
                        }
                    />
                </div>
            </div>

            <TypeInputs />

            <div className="fieldgroup">
                <div>
                    <label htmlFor="AssetTrackCheck">Medidor Numérico</label>
                    <input
                        type="checkbox"
                        name="AssetTrackCheck"
                        id="AssetTrackCheck"
                        checked={asset.numericalTrack.isChecked}
                        onChange={(e) =>
                            updateAsset((draft) => {
                                draft.numericalTrack.isChecked = e.target.checked;
                            })
                        }
                    />
                    <input
                        type="number"
                        name="assetTrack"
                        id="assetTrack"
                        aria-label="Valor máximo do medidor numérico"
                        min={1}
                        max={8}
                        value={asset.numericalTrack.maxNumber}
                        onChange={(e) => {
                            const clamped = Math.min(8, Math.max(1, Math.floor(Number(e.target.value)) || 1));
                            updateAsset((draft) => {
                                draft.numericalTrack.maxNumber = clamped;
                            });
                        }}
                    />
                </div>

                <div>
                    <label htmlFor="textTrackCheckbox">Medidor de Texto</label>
                    <input
                        type="checkbox"
                        name="textTrackCheckbox"
                        id="textTrackCheckbox"
                        checked={asset.textTrack.isChecked}
                        onChange={(e) =>
                            updateAsset((draft) => {
                                draft.textTrack.isChecked = e.target.checked;
                            })
                        }
                    />

                    <input
                        type="text"
                        name="textTrack"
                        id="textTrack"
                        aria-label="Opções do medidor de texto"
                        value={asset.textTrack.text}
                        onChange={(e) =>
                            updateAsset((draft) => {
                                draft.textTrack.text = e.target.value;
                            })
                        }
                    />
                    {asset.textTrack.isChecked && (
                        <p className="field-hint">Use vírgula para separar as opções</p>
                    )}
                </div>
            </div>

            <div className="fieldgroup">{getAdditionalFieldInputs()}</div>
        </fieldset>
    );
}
