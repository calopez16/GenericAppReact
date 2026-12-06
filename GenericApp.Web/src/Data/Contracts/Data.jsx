import createApiMethodsService from '@data/GenericApiMethods';
import { GET, POST } from '@data/GenericApiCalls';

const moduleSource = "contracts";

const dataMapper = (i, rowData) => {
    return rowData[i];
};

export const DataAPIContractsService = () => {
    const genericService = createApiMethodsService(moduleSource, dataMapper);

    return {
        ...genericService,
        getDataPagination: (pageNumber = 1, pageSize = 10, searchTerm = "", idCompany = null, dateFrom = null, dateTo = null, idSeason = null) => {
            const params = new URLSearchParams({ pageNumber, pageSize, searchTerm });
            if (idCompany) params.set('idCompany', idCompany);
            if (dateFrom) params.set('dateFrom', dateFrom);
            if (dateTo) params.set('dateTo', dateTo);
            if (idSeason) params.set('idSeason', idSeason);
            return GET(`${moduleSource}/pagination?${params}`);
        },
        getContractSeasons: (idCompany) => {
            const params = new URLSearchParams({ idCompany });
            return GET(`${moduleSource}/seasons?${params}`);
        },
        getEmployeePagination: (pageNumber = 1, pageSize = 10, searchTerm = "", idCompany = null, dateFrom = null, dateTo = null, showNoContract = false) => {
            let url = `${moduleSource}/employee-pagination?pageNumber=${pageNumber}&pageSize=${pageSize}&searchTerm=${searchTerm}`;
            if (idCompany) url += `&idCompany=${idCompany}`;
            if (dateFrom) url += `&dateFrom=${dateFrom}`;
            if (dateTo) url += `&dateTo=${dateTo}`;
            if (showNoContract) url += `&showNoContract=true`;
            return GET(url);
        },
        getPendingEmployees: (pageNumber, pageSize, searchTerm, idCompany, idSeason) => {
            const params = new URLSearchParams({ pageNumber, pageSize, searchTerm, idCompany, idSeason });
            return GET(`${moduleSource}/pending-employees?${params}`);
        },
        getPdfById: (id) => GET(`${moduleSource}/pdf/${id}`, { responseType: 'blob' }),
        getPreview: (data) => POST(`${moduleSource}/preview`, data, { responseType: 'blob' }),
        downloadZip: (ids) => POST(`${moduleSource}/download-zip`, ids, { responseType: 'blob' }),
    };
};
