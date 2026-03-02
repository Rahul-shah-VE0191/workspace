export const tableColumns = {
  claims: [
    { field: 'id', numeric: false, title: 'Claim ID' },
    { field: 'referenceClaimId', title: 'Case No.' },
    { field: 'created_on', title: 'Created' },
    { field: 'created_by', title: 'User' },
    { field: 'patientName', title: 'Patient Name' },
    {
      field: 'procedureCodes',
      title: 'Procedure',
    },
    { field: 'adjudicationResult', title: 'Result' },
  ],
  procedures: [
    { field: 'name', numeric: false, title: 'Procedure Name' },
    { field: 'organization', title: 'Organization' },
    { field: 'code', title: 'Code' },
  ],
  procedureGroup: [
    { field: 'group', title: 'Group#' },
    { field: 'groupCode', title: 'Group Code' },
    { field: 'groupName', title: 'Group Name' },
  ],
};
