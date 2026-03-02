import React, { useEffect, Fragment, useState } from 'react';
import MaterialTable, { MTableToolbar, MTablePagination } from 'material-table';
import { useParams, useHistory } from 'react-router-dom';
import useApiFetch from '../../../hooks/useApiFetch';

import { LightTooltip } from '../../atoms/CustomComponents/ToolTipLight';
import { Grid, Checkbox, Typography } from '@material-ui/core';
import VisibilityIcon from '@material-ui/icons/Visibility';
import EditIcon from '@material-ui/icons/Edit';
import DeleteIcon from '@material-ui/icons/Delete';
import { green, red, yellow } from '@material-ui/core/colors';
import FormDialog from '../FormComponents/FormDialog';
import DeleteDialog from './DeleteDialog';
import {
  extractOverridesValue,
  checkCanAddOverride,
  checkFieldHaveDataAndFilterAField,
  extractStringsFromArray,
  extractPatternOverrideForDB,
} from '../../../utils/helper';

function TableComponent(props) {
  const {
    columnName,
    tableData,
    type = '',
    headerText = 'View Item',
    removeFilter = false,
    writtenType
  } = props;
  const { path = '', viewName = '', code = '' } = useParams();
  const apiFetch = useApiFetch();
  const history = useHistory();
  const tableRef = React.useRef();

  const [expandedId, setExpandedId] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [viewRowItem, setViewRowItem] = useState({});
  const [dataId, setDataId] = useState();
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [enableFilter, setEnableFilter] = useState([]);
  let tableColumns = {
    documentOverride: [
      {
        field: 'overrides.hospitals',
        title: 'Hospitals',

        render: (rowData) =>
          rowData &&
          rowData.overrides &&
          rowData.overrides.hospitals &&
          rowData.overrides.hospitals.length > 0
            ? handleDisplayFields(rowData.overrides.hospitals, 'hospital_code')
            : 'ALL',
        customFilterAndSearch: (term, rowData) =>
          rowData &&
          rowData.overrides &&
          rowData.overrides.hospitals &&
          rowData.overrides.hospitals.length > 0 &&
          rowData.overrides.hospitals.some((item) =>
            typeof item === 'string'
              ? item.toLowerCase().trim().indexOf(term.toLowerCase().trim()) >
                -1
              : item.name
                  .toLowerCase()
                  .trim()
                  .indexOf(term.toLowerCase().trim()) > -1 ||
                item.hospital_code
                  .toLowerCase()
                  .trim()
                  .indexOf(term.toLowerCase().trim()) > -1
          ),
      },
      {
        field: 'overrides.procedures',
        title: 'Procedures',
        render: (rowData) =>
          rowData &&
          rowData.overrides &&
          rowData.overrides.procedures &&
          rowData.overrides.procedures.length > 0
            ? handleDisplayFields(
                rowData.overrides.procedures,
                'procedure_code'
              )
            : 'ALL',
        customFilterAndSearch: (term, rowData) =>
          rowData &&
          rowData.overrides &&
          rowData.overrides.procedures &&
          rowData.overrides.procedures.length > 0 &&
          rowData.overrides.procedures.some((item) =>
            typeof item === 'string'
              ? item.toLowerCase().trim().indexOf(term.toLowerCase().trim()) >
                -1
              : item.name
                  .toLowerCase()
                  .trim()
                  .indexOf(term.toLowerCase().trim()) > -1 ||
                item.procedure_code
                  .toLowerCase()
                  .trim()
                  .indexOf(term.toLowerCase().trim()) > -1
          ),
      },
      {
        field: 'overrides.override_value',
        title: 'Overrides',
        render: (rowData) =>
          rowData &&
          rowData.overrides &&
          rowData.overrides.override_value &&
          rowData.overrides.override_value.length > 0
            ? handleDisplayFields(
                rowData.overrides.override_value,
                'name',
                rowData.id
              )
            : 'None',
        customFilterAndSearch: (term, rowData) =>
          rowData &&
          rowData.overrides &&
          rowData.overrides.override_value &&
          rowData.overrides.override_value.length > 0 &&
          rowData.overrides.override_value.some((item) =>
            typeof item === 'string'
              ? item.toLowerCase().trim().indexOf(term.toLowerCase().trim()) >
                -1
              : item.name
                  .toLowerCase()
                  .trim()
                  .indexOf(term.toLowerCase().trim()) > -1
          ),
      },
    ],
    patternOverride: [
      {
        field: 'hospitals',
        title: 'Hospitals',
        render: (rowData) => {
          return rowData && rowData.hospitals && rowData.hospitals.length > 0
            ? handleDisplayFields(rowData.hospitals, 'hospital_code')
            : 'ALL';
        },
        customFilterAndSearch: (term, rowData) =>
          rowData &&
          rowData.hospitals &&
          rowData.hospitals.length > 0 &&
          rowData.hospitals.some((item) =>
            typeof item === 'string'
              ? item.toLowerCase().trim().indexOf(term.toLowerCase().trim()) >
                -1
              : item.name
                  .toLowerCase()
                  .trim()
                  .indexOf(term.toLowerCase().trim()) > -1 ||
                item.hospital_code
                  .toLowerCase()
                  .trim()
                  .indexOf(term.toLowerCase().trim()) > -1
          ),
      },
      {
        field: 'overrides',
        title: 'Overrides',
        render: (rowData) => {
          return rowData && rowData.overrides && rowData.overrides.length > 0
            ? rowData.overrides.length
            : 0;
        },
        filtering: false,
      },
    ],
    documentsList: [
      {
        field: 'name',
        title: 'Document Name',
        customFilterAndSearch: (term, rowData) =>
          rowData &&
          rowData.name &&
          rowData.name.length > 0 &&
          rowData.name.toLowerCase().trim().indexOf(term.toLowerCase().trim()) >
            -1,
      },
    ],
    annoProcedure:[
      {field: 'name',
      title: 'Name',
    },
    {
      field: 'code',
      title: 'Code',
    },
    {
      field: 'page',
      title: 'Page Number',
    },
    {
      field: 'pdf',
      title: 'PDF Number',
    },
    {
      field: 'alias',
      title: 'Alias',
    },
    {
      field: 'Keyword',
      title: 'Keyword',
    },
    ],
    annoDiagnosis: [
    {field: 'name',title:'Name'},
    {field: 'alias',title:'Alias'},
    {field: 'page',title:'Page Number'},
    {field: 'pdf',title:'Pdf Number'},
    {
      field: 'Keyword',
      title: 'Keyword',
    },
    ],
    annoDocument: [
      {field: 'name',title:'Name'},
      {field: 'page',title:'Page Number'},
      {field: 'pdf',title:'Pdf Number'},
      {
        field: 'Keyword',
        title: 'Keyword',
      },
      ],
      annoEvidence: [
        {field: 'name',title:'Name'},
        {field: 'alias',title:'Alias'},
        {field: 'page',title:'Page Number'},
        {field: 'pdf',title:'Pdf Number'},
        {
          field: 'Keyword',
          title: 'Keyword',
        },
        ],
        annoClinical: [
          {field: 'name',title:'Name'},
          {field: 'alias',title:'Alias'},
          {field:'docName',title:'Document Name'},
          {field: 'page',title:'Page Number'},
          {field: 'pdf',title:'Pdf Number'},
          {field:'value',title:'Value'},
          {field:'unit',title:'Unit'},
          {
            field: 'Keyword',
            title: 'Keyword',
          },
          ]

  };

  let columns = tableColumns[columnName];

  const handleDisplayFields = (rowData = [], fieldName, rowId) => {
    const dataList = rowData.slice(0, 2);
    const displayData = dataList
      .map((data) => (typeof data === 'string' ? data : data[fieldName]))
      .join(', ');
    return (
      <Grid item container direction='row' justify='space-between'>
        <Grid item>
          <LightTooltip
            title={`${rowData
              .map((data) =>
                typeof data === 'string' ? data : data[fieldName]
              )
              .join(',')}`}
            placement='top'
          >
            <Grid item>{`${displayData} ${
              rowData.length > 2 ? ` + ${rowData.length - 2}` : ''
            }
        `}</Grid>
          </LightTooltip>
        </Grid>
      </Grid>
    );
  };
  const handleEditClick = (e, accordionItem) => {
    e.stopPropagation();

    props.setOpenOverride(true);
    props.setOverrideEditData(accordionItem);
    props.setOverrideType('EDIT');
    props.setOverridePath(props.windowType);
  };
  const confirmDelete = (e, id) => {
    e.stopPropagation();
    setDataId(id);
    setOpenDialog(false);
    setOpenDeleteDialog(true);
  };

  const handlePatternOverrideRemoveClick = (dataId) => {
    if (dataId === null || dataId === undefined) return;
    const result = tableData.filter((listItems) => listItems.id !== dataId);

    if (type.toUpperCase() === 'VIEW') {
      let finalData = { ...props.viewData };
      finalData = checkFieldHaveDataAndFilterAField(
        finalData,
        'fk_clinical_unit',
        'id'
      );
      const patternOverrideData = extractPatternOverrideForDB(result);
      props.setAccordionOverrideList(result);

      finalData = {
        ...finalData,
        patternOverridesForValues: patternOverrideData,
      };
      const saveData = { method: 'PUT', data: JSON.stringify(finalData) };
      // console.log('finalData,', finalData);
      apiFetch(`/${path}/${code}`, saveData)
        .then((result) => {
          history.push(`/${path}/view/${code}`);
        })
        .catch((error) => {
          console.log(error);
        });
    } else {
      props.setAccordionOverrideList(result);
    }
  };

  const handleRemoveClick = (dataId) => {
    if (dataId === null || dataId === undefined) return;
    let newIndex = dataId;
    const newArray = [
      ...tableData.slice(0, dataId),

      ...tableData.slice(dataId + 1).map((item) => {
        return { ...item, id: newIndex++ };
      }),
    ];

    if (type === 'VIEW') {
      let finalData = { ...props.viewData };
      const addOverrides = checkCanAddOverride(newArray);
      finalData = checkFieldHaveDataAndFilterAField(
        finalData,
        'fk_clinical_unit',
        'id'
      );
      if (newArray.length <= 0) {
        delete finalData['overrides'];
      }
      if (addOverrides === true) {
        finalData = {
          ...finalData,
          overrides: extractOverridesValue(newArray, [
            'hospitals',
            'procedures',
            'override_value',
            'exclude_document_headers',
          ]),
        };
      }

      props.setAccordionOverrideList(newArray);
      // console.log('final data', finalData);
      const saveData = { method: 'PUT', data: JSON.stringify(finalData) };
      apiFetch(`/${path}/${code}`, saveData)
        .then((result) => {
          history.push(`/${path}/view/${code}`);
        })
        .catch((error) => {
          console.log(error);
        });
    } else {
      props.setAccordionOverrideList(newArray);
    }
  };
  const handleDialogClose = () => {
    setOpenDialog(false);
  };

  const handleRowViewClick = (rowData) => {
    if (columnName === 'documentsList') {
      props.handleViewClick(rowData);
    } else {
      setOpenDialog(true);
      setViewRowItem(rowData);
    }
  };

  const handleEnablefilter = () => {
    enableFilter.includes(columnName)
      ? setEnableFilter(enableFilter.filter((item) => item !== columnName))
      : setEnableFilter([...enableFilter, columnName]);
  };

  const handleEdit = (rowData) => {
    props.handleEditIconClick(rowData);
  };

  const handleRemove = (dataId) => {
    props.handleRemoveIconClick(dataId);
  };

  return (
    <Fragment>
      {removeFilter === false && (
        <Grid item xs={12}>
          <Checkbox
            checked={enableFilter.includes(columnName)}
            color='primary'
            onChange={handleEnablefilter}
            inputProps={{ 'aria-label': 'primary checkbox' }}
          />
          <Typography variant='subtitle2' display='inline'>
            Enable filter options
          </Typography>
        </Grid>
      )}
      
      <MaterialTable
        tableRef={tableRef}
        columns={columns && columns.length > 0 ? columns : []}
        data={tableData}
        options={{
          toolbar: false,
          emptyRowsWhenPaging: false,
          filtering: enableFilter.includes(columnName),
          paging: type === 'Annotation' ? false : true,
          rowStyle: (rowData, index) => {
            return {
              padding: type === 'Annotation' ? 3: 10,
              backgroundColor: `${
                rowData.overrideChanged === true ? `${yellow[200]}` : '#fff'
              }`,
            };
          },
        }}
        actions={type !== 'Annotation' && [
          {
            icon: () => (
              <EditIcon fontSize='small' style={{ color: green[500] }} />
            ),
            tooltip: 'Edit',
            onClick: (event, rowData) =>
              columnName === 'documentsList'
                ? handleEdit(rowData)
                : handleEditClick(event, rowData),
          },
          {
            icon: () => (
              <DeleteIcon fontSize='small' style={{ color: red[500] }} />
            ),
            tooltip: 'Delete ',
            onClick: (event, rowData) =>
              tableData.length > 0 && confirmDelete(event, rowData.id),
          },
          {
            icon: () => <VisibilityIcon color='primary' fontSize='small' />,
            tooltip: 'View ',
            onClick: (event, rowData) => handleRowViewClick(rowData),
          },
        ]}
      />
      <FormDialog
        openDialog={openDialog}
        setOpenDialog={setOpenDialog}
        headerText={headerText}
        buttonText={['Close']}
        viewDataInComponent={columnName}
        viewItem={viewRowItem}
        handleClick={handleDialogClose}
        fullWidth={true}
        handleEdit={handleEditClick}
        handleDelete={confirmDelete}
        showEditDelete={true}
      />
      <DeleteDialog
        passID={true}
        openDialog={openDeleteDialog}
        setOpenDialog={setOpenDeleteDialog}
        handleConfirm={
          columnName === 'documentOverride'
            ? handleRemoveClick
            : columnName === 'documentsList'
            ? handleRemove
            : handlePatternOverrideRemoveClick
        }
        id={dataId}
      />
    </Fragment>
  );
}
export default TableComponent;
