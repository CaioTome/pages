import Asset, { TypesIndexes } from 'src/types/Asset';
import { assetTypesMap } from 'src/assets/data/typesData';

export const placeholderAsset: Asset = {
    title: 'Melhoria de Motor',
    type: {
        id: TypesIndexes.MODULE,
        name: assetTypesMap.get(TypesIndexes.MODULE).name,
        hue: assetTypesMap.get(TypesIndexes.MODULE).hue,
    },
    description: 'Descrição opcional',
    image: {
        path: '',
        size: 100,
    },
    numericalTrack: {
        isChecked: false,
        maxNumber: 1,
    },
    textTrack: {
        isChecked: false,
        text: 'Avariado, Amaldiçoado',
    },
    additionalFields: [
        {
            id: 0,
            isChecked: false,
            text: `NOME`,
        },
        {
            id: 1,
            isChecked: false,
            text: `CAMPO`,
        },
    ],
    upgrades: [
        {
            id: 0,
            isChecked: true,
            text: `Os motores finamente ajustados do seu veículo aceleram suas viagens. Quando você --Empreender uma Expedição-- (+astúcia) e obtiver um sucesso forte, ganhe +1 de ímpeto; em um sucesso forte com 6 no dado de ação, ganhe +2 de ímpeto em vez de +1.`,
            isDisplayed: true,
        },
        {
            id: 1,
            isChecked: false,
            text: `Quando --Entrar na Batalha--, escolha uma opção (antes de rolar).
* Manobra: Adicione +1 e ganhe +1 de ímpeto em um sucesso forte.
* Impulso: Ganhe +2 de ímpeto em um acerto.`,
            isDisplayed: true,
        },
        {
            id: 2,
            isChecked: false,
            text: `Ao realizar uma manobra desesperada para perseguir um inimigo, escapar de uma ameaça ou alcançar distância ideal, você pode forçar seus motores ao limite. Se fizer isso (decida após rolar), rerrole quaisquer dados e considere um sucesso fraco como sucesso forte. Em seguida, --Resistir a Dano-- (-2).`,
            isDisplayed: true,
        },
    ],
};
