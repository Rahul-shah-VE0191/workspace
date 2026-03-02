import React, { useState, Fragment, useEffect } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import useApiFetch from '../../../hooks/useApiFetch';
import {
  extractOverridesValue,
  checkCanAddOverride,
  checkFieldHaveDataAndFilterAField,
  extractStringsFromArray,
} from '../../../utils/helper';
import {
  Typography,
  Grid,
  Chip,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Divider,
} from '@material-ui/core';

import EditIcon from '@material-ui/icons/Edit';
import DeleteIcon from '@material-ui/icons/Delete';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import Style, { chipColorTheme } from '../style';
import { green, red, yellow } from '@material-ui/core/colors';
import {
  SmallLightTooltip,
  LightTooltip,
} from '../../atoms/CustomComponents/ToolTipLight';
import DeleteDialog from '../../atoms/CustomComponents/DeleteDialog';
import { ThemeProvider } from '@material-ui/styles';

function OverrideListView(props) {
  const classes = Style();
  const { path = '', viewName = '', code = '' } = useParams();
  const apiFetch = useApiFetch();
  const history = useHistory();
  const [expanded, setExpanded] = useState(false);
  const [reloadId, setReloadId] = useState(0);
  const [openDeleteDialog, setOpenDeleteDialog] = React.useState(false);
  const [dataId, setDataId] = useState(null);

  const {
    type = '',
    accordionOverrideList,
    setAccordionOverrideList,
    setOpenOverride,
    setOverrideEditData,
    setOverrideType,
    setOverridePath,
  } = props;

  const handleItemsSelect = (items, tid) => {
    const overrideItem = accordionOverrideList.find(
      (accItem) => accItem.id === tid
    );
    const updatedItem = {
      ...overrideItem,
      ['overrides']: { ...overrideItem.overrides, ...items },
    };
    const newList = accordionOverrideList.map((item) => {
      return item.id === tid ? { ...item, ...updatedItem } : item;
    });
    setAccordionOverrideList(newList || []);
  };
  const handleAddClick = (e, id) => {
    e.stopPropagation();
    const data = [
      {
        id: id + 1,
        overrides: {
          hospitals: [],
          procedures: [],
          override_value: [],
          exclude_document_headers: [],
        },
      },
    ];
    let newIndex = id + 1;

    const firstSet = [...accordionOverrideList.slice(0, id + 1)];
    const secondSet = [
      ...accordionOverrideList.slice(id + 1).map((item) => {
        newIndex = newIndex + 1;
        return { ...item, id: newIndex };
      }),
    ];

    setAccordionOverrideList([...firstSet, ...data, ...secondSet]);
    setReloadId(reloadId === id + 1 ? id + 2 : id + 1);
    setExpanded(`panel${id + 1}`);
  };

  const confirmDelete = (e, id) => {
    e.stopPropagation();
    setDataId(id);
    setExpanded(false);
    setOpenDeleteDialog(true);
  };

  const handleRemoveClick = (dataId) => {
    if (dataId === null || dataId === undefined) return;
    let newIndex = dataId;
    const newArray = [
      ...accordionOverrideList.slice(0, dataId),

      ...accordionOverrideList.slice(dataId + 1).map((item) => {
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

      setAccordionOverrideList(newArray);
      const saveData = { method: 'PUT', data: JSON.stringify(finalData) };
      apiFetch(`/${path}/${code}`, saveData)
        .then((result) => {
          history.push(`/${path}/view/${code}`);
        })
        .catch((error) => {
          console.log(error);
        });
    } else {
      setAccordionOverrideList(newArray);
    }
  };

  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };
  const extractFieldTextAndLength = (
    fieldList,
    fieldName,
    objectField = ''
  ) => {
    const fieldLength = fieldList && fieldList.length;
    const newList = fieldList.slice(0, 1);

    const slicedFields =
      newList && newList.length > 0
        ? newList.map((field) =>
            typeof field === 'string' ? field : field[fieldName]
          )
        : objectField === 'exclude_document_headers'
        ? ['None']
        : ['ALL'];

    return { fieldLength, slicedFields };
  };

  const handleEditClick = (e, accordionItem) => {
    e.stopPropagation();
    setExpanded(false);
    setOpenOverride(true);
    setOverrideEditData(accordionItem);
    setOverrideType('EDIT');
    setOverridePath(props.windowType);
  };

  return (
    <Grid item xs={12} container>
      {accordionOverrideList.map((accordionItem, index) => {
        const hosData =
          (accordionItem &&
            accordionItem.overrides &&
            accordionItem.overrides.hospitals) ||
          [];
        const pData =
          (accordionItem &&
            accordionItem.overrides &&
            accordionItem.overrides.procedures) ||
          [];
        const ovrData =
          (accordionItem &&
            accordionItem.overrides &&
            accordionItem.overrides.override_value) ||
          [];
        const exclData =
          (accordionItem &&
            accordionItem.overrides &&
            accordionItem.overrides.exclude_document_headers) ||
          [];

        const hospitalData = extractFieldTextAndLength(
          hosData,
          'hospital_code'
        );

        const procedureData = extractFieldTextAndLength(
          pData,
          'procedure_code'
        );
        const overrideData = extractFieldTextAndLength(ovrData, 'name');
        const excludeDocData = extractFieldTextAndLength(
          exclData,
          'name',
          'exclude_document_headers'
        );
        return (
          <Accordion
            expanded={expanded === `panel${index}`}
            onChange={handleChange(`panel${index}`)}
            key={`accordionOverride_${reloadId}_${index}`}
            style={{
              borderLeft: `5px solid #2196f3`,
              width: '100%',
              backgroundColor: `${
                accordionItem &&
                accordionItem.overrideChanged &&
                expanded !== `panel${index}` &&
                accordionItem.overrideChanged === true
                  ? yellow[200]
                  : ''
              }`,
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              aria-controls={`panel${index}bh-content`}
              id={`panel${index}bh-content`}
            >
              <Grid item container direction='row'>
                <Grid item xs={2} container direction='row' spacing={1}>
                  {
                    <Fragment>
                      <Grid item style={{ marginRight: 5 }}>
                        <SmallLightTooltip
                          title={`Edit Override`}
                          placement='bottom'
                        >
                          <EditIcon
                            onClick={(e) =>
                              accordionOverrideList.length > 0 &&
                              handleEditClick(e, accordionItem)
                            }
                            style={{ color: green[500] }}
                          />
                        </SmallLightTooltip>
                      </Grid>
                      <Grid item>
                        <SmallLightTooltip
                          title={`Delete Override`}
                          placement='bottom'
                        >
                          <DeleteIcon
                            onClick={(e) =>
                              accordionOverrideList.length > 0 &&
                              confirmDelete(e, accordionItem.id)
                            }
                            style={{ color: red[500] }}
                          />
                        </SmallLightTooltip>
                      </Grid>
                    </Fragment>
                  }
                </Grid>

                <Grid item xs container direction='row'>
                  {
                    <Fragment>
                      <LightTooltip
                        title={`${extractStringsFromArray(
                          hosData,
                          'hospital_code'
                        )}`}
                        placement='top'
                      >
                        <Grid item xs={4} style={{ marginLeft: 10 }}>
                          {hospitalData &&
                            hospitalData.slicedFields &&
                            hospitalData.slicedFields.map((data, hosIndex) => {
                              return (
                                <Fragment key={`${data}_${hosIndex}`}>
                                  <Typography
                                    display='inline'
                                    variant='body2'
                                  >{` ${data.slice(0, 15)} ${
                                    data && data.length > 15 ? '...' : ''
                                  }`}</Typography>
                                  <Typography display='inline' variant='body2'>
                                    {hospitalData &&
                                    hospitalData.fieldLength &&
                                    hospitalData.fieldLength !== 1
                                      ? ` + ${hospitalData.fieldLength - 1}`
                                      : ''}
                                  </Typography>
                                </Fragment>
                              );
                            })}
                        </Grid>
                      </LightTooltip>
                      <LightTooltip
                        title={`${extractStringsFromArray(
                          pData,
                          'procedure_code'
                        )}`}
                        placement='top'
                      >
                        <Grid item xs={4}>
                          {procedureData &&
                            procedureData.slicedFields &&
                            procedureData.slicedFields.map((data, pIndex) => {
                              return (
                                <Fragment key={`${data}_${pIndex}`}>
                                  <Typography
                                    display='inline'
                                    variant='body2'
                                  >{`${data.slice(0, 15)} ${
                                    data && data.length > 15 ? '...' : ''
                                  }`}</Typography>
                                  <Typography display='inline' variant='body2'>
                                    {procedureData &&
                                    procedureData.fieldLength &&
                                    procedureData.fieldLength !== 1
                                      ? ` + ${procedureData.fieldLength - 1}`
                                      : ''}
                                  </Typography>
                                </Fragment>
                              );
                            })}
                        </Grid>
                      </LightTooltip>
                      <LightTooltip
                        title={`${extractStringsFromArray(ovrData, 'name')}`}
                        placement='top'
                      >
                        <Grid item xs={3}>
                          {overrideData &&
                            overrideData.slicedFields &&
                            overrideData.slicedFields.map((data, orIndex) => {
                              return (
                                <Fragment key={`${data}_${orIndex}`}>
                                  <Typography
                                    display='inline'
                                    variant='body2'
                                  >{`${data.slice(0, 10)} ${
                                    data && data.length > 10 ? '...' : ''
                                  }`}</Typography>
                                  <Typography display='inline' variant='body2'>
                                    {overrideData &&
                                    overrideData.fieldLength &&
                                    overrideData.fieldLength !== 1
                                      ? ` + ${overrideData.fieldLength - 1}`
                                      : ''}
                                  </Typography>
                                </Fragment>
                              );
                            })}
                        </Grid>
                      </LightTooltip>
                      {/* <LightTooltip
                        title={`${extractStringsFromArray(exclData, 'name')}`}
                        placement='top'
                      >
                        <Grid item xs={2}>
                          {excludeDocData &&
                            excludeDocData.slicedFields &&
                            excludeDocData.slicedFields.map((data, orIndex) => {
                              return (
                                <Fragment key={`${data}_${orIndex}`}>
                                  <Typography
                                    display='inline'
                                    variant='body2'
                                  >{`${data.slice(0, 10)} ${
                                    data && data.length > 10 ? '...' : ''
                                  }`}</Typography>
                                  <Typography display='inline' variant='body2'>
                                    {excludeDocData &&
                                    excludeDocData.fieldLength &&
                                    excludeDocData.fieldLength !== 1
                                      ? ` + ${excludeDocData.fieldLength - 1}`
                                      : ''}
                                  </Typography>
                                </Fragment>
                              );
                            })}
                        </Grid>
                          </LightTooltip>*/}
                    </Fragment>
                  }
                </Grid>
              </Grid>
            </AccordionSummary>
            <AccordionDetails key={`accordiondetailsOverride_${index}`}>
              <AccordionTextDisplay accordionItem={accordionItem} type={type} />
            </AccordionDetails>
            <DeleteDialog
              passID={true}
              openDialog={openDeleteDialog}
              setOpenDialog={setOpenDeleteDialog}
              handleConfirm={handleRemoveClick}
              id={dataId}
            />
          </Accordion>
        );
      })}
    </Grid>
  );
}
export default OverrideListView;

export function AccordionTextDisplay(props) {
  const { accordionItem, type, displayDivider = true } = props;
  const classes = Style();
  const DisplayAccordionItems = (field, displayName = '', fieldName = '') => {
    return (
      <Fragment>
        {accordionItem &&
        accordionItem.overrides &&
        accordionItem.overrides[field] &&
        accordionItem.overrides[field].length <= 0 ? (
          <Fragment>
            <Typography display='inline' variant='body2'>
              {field === 'exclude_document_headers' ? `None` : `All`}
            </Typography>
            {accordionItem &&
              accordionItem.deleted &&
              accordionItem.deleted[field] &&
              accordionItem.deleted[field].length > 0 &&
              accordionItem.deleted[field].map((data, index) => {
                return (
                  <ThemeProvider theme={chipColorTheme}>
                    <Chip
                      label={`${
                        typeof data === 'string' ? data : data[fieldName]
                      }`}
                      color='secondary'
                      variant='outlined'
                      style={{
                        marginRight: 10,
                        marginLeft: 10,
                        textDecoration: 'line-through',
                      }}
                      className={classes.chipDeleteDisplay}
                    ></Chip>
                  </ThemeProvider>
                );
              })}
          </Fragment>
        ) : (
          <Fragment>
            {accordionItem &&
              accordionItem.overrides &&
              accordionItem.overrides[field] &&
              accordionItem.overrides[field].map((data, index) => {
                const dataField =
                  typeof data === 'string' ? data : data[fieldName];
                const dataAdded =
                  accordionItem &&
                  accordionItem.added &&
                  accordionItem.added[field] &&
                  accordionItem.added[field].length > 0 &&
                  accordionItem.added[field].includes(dataField);

                return (
                  <Fragment key={`${data}_${index}`}>
                    <ThemeProvider theme={chipColorTheme}>
                      <Chip
                        label={`${
                          typeof data === 'string' ? data : data[fieldName]
                        }`}
                        color={`${dataAdded === true ? 'primary' : 'default'}`}
                        variant='outlined'
                        style={{ marginRight: 10, marginBottom: 5 }}
                        className={classes.chipDisplay}
                      ></Chip>
                    </ThemeProvider>
                  </Fragment>
                );
              })}
            {accordionItem &&
              accordionItem.deleted &&
              accordionItem.deleted[field] &&
              accordionItem.deleted[field].length > 0 &&
              accordionItem.deleted[field].map((data, index) => {
                return (
                  <ThemeProvider theme={chipColorTheme}>
                    <Chip
                      label={`${
                        typeof data === 'string' ? data : data[fieldName]
                      }`}
                      color='secondary'
                      variant='outlined'
                      style={{
                        marginRight: 10,
                        marginLeft: 10,
                        textDecoration: 'line-through',
                      }}
                      className={classes.chipDeleteDisplay}
                    ></Chip>
                  </ThemeProvider>
                );
              })}
          </Fragment>
        )}
      </Fragment>
    );
  };
  return (
    <Grid item container direction='column' spacing={1}>
      {displayDivider === true && <Divider />}
      <Grid item style={{ padding: 15 }}>
        <Typography
          display='inline'
          variant='body2'
          style={{ marginRight: 44 }}
        >
          Hospitals :
        </Typography>
        {DisplayAccordionItems('hospitals', 'Hospitals', 'hospital_code')}
      </Grid>
      <Divider />
      <Grid item style={{ padding: 15 }}>
        <Typography
          display='inline'
          variant='body2'
          style={{ marginRight: 32 }}
        >
          Procedures :
        </Typography>
        {DisplayAccordionItems('procedures', 'Procedures', 'procedure_code')}
      </Grid>
      <Divider />
      <Grid item style={{ padding: 15 }}>
        <Typography
          display='inline'
          variant='body2'
          style={{ marginRight: 10 }}
        >
          Override :
        </Typography>
        {DisplayAccordionItems('override_value', 'Override Rule', 'name')}
      </Grid>
      <Divider />
      <Grid item style={{ padding: 15 }}>
        <Typography
          display='inline'
          variant='body2'
          style={{ marginRight: 10 }}
        >
          Excluded Document Headers :
        </Typography>
        {DisplayAccordionItems(
          'exclude_document_headers',
          'Excluded Document Headers',
          'name'
        )}
      </Grid>
    </Grid>
  );
}
