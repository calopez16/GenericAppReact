import createApiMethodsService from '@data/GenericApiMethods';
import { GET, POST, PUT } from '@data/GenericApiCalls';

const moduleSource = "manifests";

const dataMapper = (i, rowData) => {
    return rowData;
};

export const dataApiManifestsService = () => {
    const genericService = createApiMethodsService(moduleSource, dataMapper);

    return {
        ...genericService,
        getDataCompanyPagination: (idCompany, pageNumber = 1, pageSize = 10, searchTerm = "", idSeason = '', shipmentDateFrom = '', shipmentDateTo = '') => {
            const params = new URLSearchParams({ pageNumber, pageSize, searchTerm });
            if (idSeason) params.set('idSeason', idSeason);
            if (shipmentDateFrom) params.set('shipmentDateFrom', shipmentDateFrom);
            if (shipmentDateTo) params.set('shipmentDateTo', shipmentDateTo);
            return GET(`${moduleSource}/${idCompany}/pagination?${params}`);
        },

    };
};