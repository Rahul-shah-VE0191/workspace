import React, { useState, Fragment,  } from 'react';
import {
  
  Typography,
  Grid,
  Chip,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Divider,
  
} from '@material-ui/core';

import DeleteIcon from '@material-ui/icons/Delete';
import AddCircleIcon from '@material-ui/icons/AddCircle';

import ExpandMoreIcon from '@material-ui/icons/ExpandMore';

import Style from '../style';
import FormMultiSelect from '../../atoms/FormComponents/FormMultiSelect';
import { green, red } from '@material-ui/core/colors';
import { SmallLightTooltip } from '../../atoms/CustomComponents/ToolTipLight';

function DynamicAccordionAdd(props) {
  const classes = Style();
  const [expanded, setExpanded] = useState(false);
  const [reloadId, setReloadId] = useState(0);

  const { type, accordionOverrideList, setAccordionOverrideList } = props;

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
    setAccordionOverrideList(newList);
  };
  const handleAddClick = (e, id) => {
    e.stopPropagation();
    const data = [
      {
        id: id + 1,
        overrides: { hospitals: [], procedures: [], override_value: [] },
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
  const handleRemoveClick = (e, id) => {
    e.stopPropagation();
    setExpanded(false);
    let newIndex = id;
    const newArray = [
      ...accordionOverrideList.slice(0, id),

      ...accordionOverrideList.slice(id + 1).map((item) => {
        return { ...item, id: newIndex++ };
      }),
    ];
    setAccordionOverrideList(newArray);
  };

  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };
  const extractFieldTextAndLength = (fieldList, fieldName) => {
    if (!fieldList || (fieldList && fieldList.length <= 0)) return;
    const fieldLength = fieldList.length;
    const newList = fieldList.slice(0, 1);
    const slicedFields =
      type === 'VIEW'
        ? newList
        : newList &&
          newList.length > 0 &&
          newList.map((field) => field[fieldName]);
    return { fieldLength, slicedFields };
  };

  return (
    <Grid item xs={12} container>
      {accordionOverrideList.map((accordionItem, index) => {
        const hosData =
          type === 'VIEW'
            ? accordionItem.hospitals
            : (accordionItem &&
                accordionItem.overrides &&
                accordionItem.overrides.hospitals) ||
              [];
        const pData =
          type === 'VIEW'
            ? accordionItem.procedures
            : (accordionItem &&
                accordionItem.overrides &&
                accordionItem.overrides.procedures) ||
              [];
        const ovrData =
          type === 'VIEW'
            ? accordionItem.override_value
            : (accordionItem &&
                accordionItem.overrides &&
                accordionItem.overrides.override_value) ||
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
        return (
          <Accordion
            expanded={expanded === `panel${index}`}
            onChange={handleChange(`panel${index}`)}
            key={`accordionOverride_${reloadId}_${index}`}
            style={{ borderLeft: `5px solid #2196f3`, width: '100%' }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              aria-controls={`panel${index}bh-content`}
              id={`panel${index}bh-content`}
            >
              <Grid item container direction='row'>
                {type !== 'VIEW' && (
                  <Grid item xs={1} container direction='row'>
                    <Grid item>
                      <SmallLightTooltip
                        title={`Add new override`}
                        placement='bottom'
                      >
                        <AddCircleIcon
                          onClick={(e) => handleAddClick(e, accordionItem.id)}
                          style={{ color: green[500], marginRight: 10 }}
                        />
                      </SmallLightTooltip>
                    </Grid>

                    <Grid item>
                      <SmallLightTooltip
                        title={`Delete override`}
                        placement='bottom'
                      >
                        <DeleteIcon
                          onClick={(e) =>
                            accordionOverrideList.length > 1 &&
                            handleRemoveClick(e, accordionItem.id)
                          }
                          style={{ color: red[500] }}
                        />
                      </SmallLightTooltip>
                    </Grid>
                  </Grid>
                )}
                <Grid item xs container direction='row'>
                  {type !== 'VIEW' &&
                  hospitalData === undefined &&
                  procedureData === undefined &&
                  overrideData === undefined ? (
                    <Grid item style={{ marginLeft: 10 }}>
                      <Typography variant='subtitle1'>
                        {`${
                          expanded === `panel${index}`
                            ? 'Choose  Hospitals, Procedures and then corresponding override'
                            : 'Expand to add new override '
                        } `}
                      </Typography>
                    </Grid>
                  ) : (
                    <Fragment>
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
                      <Grid item xs={3}>
                        {overrideData &&
                          overrideData.slicedFields &&
                          overrideData.slicedFields.map((data, orIndex) => {
                            return (
                              <Fragment key={`${data}_${orIndex}`}>
                                {console.log('data length', data, data.length)}
                                <Typography
                                  display='inline'
                                  variant='body2'
                                >{`${data.slice(0, 15)} ${
                                  data && data.length > 15 ? '...' : ''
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
                    </Fragment>
                  )}
                </Grid>
              </Grid>
            </AccordionSummary>
            <AccordionDetails key={`accordiondetailsOverride_${index}`}>
              {props && props.type === 'VIEW' ? (
                <AccordionTextDisplay accordionItem={accordionItem} />
              ) : (
                <Grid item xs={12} container direction='row' spacing={1}>
                  <Grid
                    item
                    lg={5}
                    md={7}
                    sm={10}
                    xs={12}
                    style={{ marginBottom: 10 }}
                  >
                    <Typography variant='body1' gutterBottom>
                      Hospitals
                    </Typography>
                    <FormMultiSelect
                      id={`hospitals`}
                      handleSelect={handleItemsSelect}
                      displayValue='hospital_code'
                      placeholder='Choose hospitals'
                      selectionLimit={10}
                      module={'hospitals'}
                      tid={accordionItem.id}
                      selectedValue={
                        accordionItem &&
                        accordionItem.overrides &&
                        accordionItem.overrides.hospitals &&
                        accordionItem.overrides.hospitals.length > 0
                          ? accordionItem.overrides.hospitals
                          : {}
                      }
                      returnValue={'ALL'}
                    />
                  </Grid>
                  <Grid
                    item
                    lg={5}
                    md={7}
                    sm={10}
                    xs={12}
                    style={{ marginBottom: 10 }}
                  >
                    <Typography variant='body1' gutterBottom>
                      Procedures
                    </Typography>

                    <FormMultiSelect
                      id={`procedures`}
                      handleSelect={handleItemsSelect}
                      displayValue='procedure_code'
                      placeholder='Choose procedures'
                      selectionLimit={10}
                      module={'procedures'}
                      tid={accordionItem.id}
                      selectedValue={
                        accordionItem &&
                        accordionItem.overrides &&
                        accordionItem.overrides.procedures &&
                        accordionItem.overrides.procedures.length > 0
                          ? accordionItem.overrides.procedures
                          : {}
                      }
                      returnValue={'ALL'}
                    />
                  </Grid>
                  <Grid
                    item
                    lg={5}
                    md={7}
                    sm={10}
                    xs={12}
                    style={{ marginBottom: 10 }}
                  >
                    <Typography variant='body1' gutterBottom>
                      Override
                    </Typography>

                    <FormMultiSelect
                      id={`override_value`}
                      handleSelect={handleItemsSelect}
                      displayValue='name'
                      placeholder='Choose documents'
                      selectionLimit={10}
                      module={'document'}
                      tid={accordionItem.id}
                      selectedValue={
                        accordionItem &&
                        accordionItem.overrides &&
                        accordionItem.overrides.override_value &&
                        accordionItem.overrides.override_value.length > 0
                          ? accordionItem.overrides.override_value
                          : {}
                      }
                      returnValue={'ALL'}
                    />
                  </Grid>
                </Grid>
              )}
            </AccordionDetails>
          </Accordion>
        );
      })}
    </Grid>
  );
}
export default DynamicAccordionAdd;

function AccordionTextDisplay(props) {
  const { accordionItem } = props;
  const classes = Style();
  const DisplayAccordionItems = (field, displayName = '') => {
    return (
      <Fragment>
        {accordionItem &&
        accordionItem[field] &&
        accordionItem[field].length <= 0 ? (
          <Typography display='inline' variant='body2'>{`All`}</Typography>
        ) : (
          accordionItem &&
          accordionItem[field] &&
          accordionItem[field].map((data, index) => {
            return (
              <Fragment key={`${data}_${index}`}>
                <Chip
                  label={`${data}`}
                  variant='outlined'
                  className={classes.chipDisplay}
                ></Chip>
              </Fragment>
            );
          })
        )}
      </Fragment>
    );
  };
  return (
    <Grid item container direction='column' spacing={1}>
      <Divider />
      <Grid item style={{ padding: 15 }}>
        <Typography
          display='inline'
          variant='body2'
          style={{ marginRight: 44 }}
        >
          Hospitals
        </Typography>
        {DisplayAccordionItems('hospitals', 'Hospitals')}
      </Grid>
      <Divider />
      <Grid item style={{ padding: 15 }}>
        <Typography
          display='inline'
          variant='body2'
          style={{ marginRight: 32 }}
        >
          Procedures
        </Typography>
        {DisplayAccordionItems('procedures', 'Procedures')}
      </Grid>
      <Divider />
      <Grid item style={{ padding: 15 }}>
        <Typography
          display='inline'
          variant='body2'
          style={{ marginRight: 10 }}
        >
          Override
        </Typography>
        {DisplayAccordionItems('override_value', 'Override Rule')}
      </Grid>
    </Grid>
  );
}
