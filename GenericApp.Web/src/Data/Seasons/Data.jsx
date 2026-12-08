import createApiMethodsService from '@data/GenericApiMethods';
import { PUT } from '@data/GenericApiCalls';
const moduleSource = "seasons";

const dataMapper = (i, rowData) => {
    return rowData[i];
};

export const DataAPISeasonsService = () => {
    const genericService = createApiMethodsService(moduleSource, dataMapper);

    return {
        ...genericService,
        close: (dataId) => PUT(`${moduleSource}/close/${dataId}`),
        open: (dataId, seasonsToClose = []) => {
            const params = new URLSearchParams();
            seasonsToClose.forEach(id => params.append('seasonsToClose', id));
            const query = params.toString();
            return PUT(`${moduleSource}/open/${dataId}${query ? `?${query}` : ''}`, null, true);
        }
    };
};