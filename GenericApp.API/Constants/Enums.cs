namespace GenericApp.API.Constants
{
    public enum AppPolicies
    {
        User,
        IsDisabled,
        IsChangePasswordNeeded
    }

    public enum AppRoles
    {
        Administrator,
        User,
        MultiEmpresa
    }

    public enum ShipmentsStatus
    {
        Activa = 1,
        Concluida = 2
    }

    public enum ManifestStatusEnum
    {
        Activa = 1,
        Concluida = 2
    }

    public enum ContractTemplateVariablesEnum
    {
        nombreEmpresa,
        fechaActualContrato,
        clave,
        nombre,
        nacionalidad,
        edad,
        sexo,
        estadoCivil,
        curp,
        rfc,
        numeroAfiliacionImss,
        domicilio,
        puesto,
        turno,
        salarioDiarioBase,
        fechaInicioContrato,
        FechaInicioContrato_FormatoLargo,
        FechaInicioContrato_FormatoLargo2,
        fechaTerminacionContrato,
        fechaActualFormatoCorto,
        fechaActualFormatoLargo,
        firmaContrato,
        Beneficiario1,
        Beneficiario1_Domicilio,
        Beneficiario1_FechaNacimiento,
        Beneficiario1_Telefono,
        Beneficiario1_Porcentaje,
        Beneficiario1_Parentezco,
        Beneficiario2,
        Beneficiario2_Domicilio,
        Beneficiario2_FechaNacimiento,
        Beneficiario2_Telefono,
        Beneficiario2_Porcentaje,
        Beneficiario2_Parentezco,
        Beneficiario3,
        Beneficiario3_Domicilio,
        Beneficiario3_FechaNacimiento,
        Beneficiario3_Telefono,
        Beneficiario3_Porcentaje,
        Beneficiario3_Parentezco,
        Beneficiario4,
        Beneficiario4_Domicilio,
        Beneficiario4_FechaNacimiento,
        Beneficiario4_Telefono,
        Beneficiario4_Porcentaje,
        Beneficiario4_Parentezco,
        ContactoEmergencia,
        ContactoEmergenciaParentezco,
        ContactoEmergenciaTelefono,
        Fecha_FirmaContrato_FormatoCorto,
        Fecha_FirmaContrato_FormatoLargo,
    }
}
