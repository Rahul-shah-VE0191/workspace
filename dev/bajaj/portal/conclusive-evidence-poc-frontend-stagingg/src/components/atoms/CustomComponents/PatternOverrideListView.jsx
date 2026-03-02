import React, { useState, Fragment, useEffect } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import useApiFetch from '../../../hooks/useApiFetch';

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
import Style from '../style';
import { green, red, yellow } from '@material-ui/core/colors';
import { SmallLightTooltip } from '../../atoms/CustomComponents/ToolTipLight';
import DeleteDialog from '../../atoms/CustomComponents/DeleteDialog';
import {
  checkFieldHaveDataAndFilterAField,
  extractPatternOverrideForDB,
} from '../../../utils/helper';

function PatternOverrideListView(props) {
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
    patternOverrideList,
    setPatternOverrideList,
    setOpenOverride,
    setOverrideType,
    setOverrideEditData,
    setOverridePath,
  } = props;

  const handleItemsSelect = (items, tid) => {};
  const handleAddClick = (e, id) => {
    e.stopPropagation();
  };

  const confirmDelete = (e, id) => {
    e.stopPropagation();
    setDataId(id);
    setExpanded(false);
    setOpenDeleteDialog(true);
  };

  const handleRemoveClick = (dataId) => {
    if (dataId === null || dataId === undefined) return;
    const result = patternOverrideList.filter(
      (listItems) => listItems.id !== dataId
    );

    if (type.toUpperCase() === 'VIEW') {
      let finalData = { ...props.viewData };
      finalData = checkFieldHaveDataAndFilterAField(
        finalData,
        'fk_clinical_unit',
        'id'
      );
      const patternOverrideData = extractPatternOverrideForDB(result);
      setPatternOverrideList(result);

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
      setPatternOverrideList(result);
    }
  };

  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  const handleEditClick = (e, patternItem) => {
    e.stopPropagation();
    setExpanded(false);
    setOpenOverride(true);
    setOverrideEditData(patternItem);
    setOverrideType('EDIT');
    setOverridePath('patternOverride');
  };

  const extractHospitalCodeForDisplay = (patternItem) => {
    const data =
      patternItem && patternItem.hospitals && patternItem.hospitals.length > 0
        ? patternItem.hospitals
        : [];
    const greater = data.length > 0 && data.length > 3 ? true : false;
    let resultString =
      data &&
      data.slice(0, 3).map((hosItem, hIndex) => {
        return `${
          typeof hosItem === 'string'
            ? hosItem
            : hosItem === null
            ? ''
            : hosItem.hospital_code
        }`;
      });

    resultString = `${resultString.join(', ')} ${
      greater ? ` + ${patternItem.hospitals.length - 3}` : ''
    }`;
    return resultString;
  };

  return (
    <Grid item xs={12} container>
      {patternOverrideList.map((patternItem, index) => {
        return (
          <Accordion
            expanded={expanded === `panel${index}`}
            onChange={handleChange(`panel${index}`)}
            key={`patternOverride_${reloadId}_${index}`}
            style={{
              borderLeft: `5px solid #2196f3`,
              width: '100%',
              backgroundColor: `${
                patternItem &&
                patternItem.overrideChanged &&
                expanded !== `panel${index}` &&
                patternItem.overrideChanged === true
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
                {
                  <Grid item xs={2} container direction='row' spacing={1}>
                    <Fragment>
                      <Grid item style={{ marginRight: 5 }}>
                        <SmallLightTooltip
                          title={`Edit Pattern Override`}
                          placement='bottom'
                        >
                          <EditIcon
                            onClick={(e) =>
                              patternOverrideList.length > 0 &&
                              handleEditClick(e, patternItem)
                            }
                            style={{ color: green[500] }}
                          />
                        </SmallLightTooltip>
                      </Grid>
                      <Grid item>
                        <SmallLightTooltip
                          title={`Delete Pattern Override`}
                          placement='bottom'
                        >
                          <DeleteIcon
                            onClick={(e) =>
                              patternOverrideList.length > 0 &&
                              confirmDelete(e, patternItem.id)
                            }
                            style={{ color: red[500] }}
                          />
                        </SmallLightTooltip>
                      </Grid>
                    </Fragment>
                  </Grid>
                }

                <Grid item xs container direction='row'>
                  <Typography variant='body2'>
                    {extractHospitalCodeForDisplay(patternItem)}
                    {`  ${
                      patternItem &&
                      patternItem.overrides &&
                      patternItem.overrides.length > 0
                        ? `  Overrides: ${patternItem.overrides.length}`
                        : ''
                    }`}
                  </Typography>
                </Grid>
              </Grid>
            </AccordionSummary>
            <AccordionDetails key={`patterndetailsOverride_${index}`}>
              <AccordionTextDisplay patternItem={patternItem} type={type} />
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
export default PatternOverrideListView;

export function AccordionTextDisplay(props) {
  const { patternItem, displayDivider = false } = props;

  const setDisplayValue = (textData) => {
    let newItem = '';
    let selectedOption = textData.toLowerCase();
    if (selectedOption === 'attributename') {
      newItem = 'Name';
    } else if (selectedOption === 'whitespaces') {
      newItem = 'Whitespaces';
    } else if (selectedOption === 'attributeunit') {
      newItem = 'Unit';
    } else if (selectedOption === 'newline') {
      newItem = 'New Line';
    } else if (selectedOption === 'valueexpression') {
      newItem = 'Value';
    } else if (selectedOption === 'string') {
      newItem = 'Text';
    }
    return newItem;
  };

  const patternDisplay = (patternText) => {
    let resString = [];
    const result = patternText.map((item) =>
      item.toUpperCase() === 'NUMBER'
        ? [...resString, 'N']
        : item.toUpperCase() === 'NUMBERRANGE'
        ? [...resString, 'NR']
        : item.toUpperCase() === 'TEXT'
        ? [...resString, 'T']
        : ''
    );

    return `[${result.join(', ')}]`;
  };

  const displayTextInChip = (item) => {
    const patternString =
      item && item.pattern && item.pattern.length > 0
        ? patternDisplay(item.pattern)
        : item.type === 'string'
        ? item.length
          ? `[L: ${item.length},  ${
              item.shouldNotPresent && item.shouldNotPresent === true
                ? 'not present'
                : 'present'
            }]`
          : item.value
          ? `[${item.value} ,  ${
              item.shouldNotPresent && item.shouldNotPresent === true
                ? 'not present'
                : 'present'
            }]`
          : ''
        : '';

    return `${setDisplayValue(item.type)} ${patternString} `;
  };

  return (
    <Grid item container direction='column' spacing={1}>
      {displayDivider === true && <Divider />}
      <Grid item style={{ padding: 15 }}>
        <Typography display='inline' variant='body2' style={{ marginRight: 5 }}>
          Hospitals :
        </Typography>
        {patternItem &&
          patternItem.hospitals &&
          patternItem.hospitals.map((hosItem, hIndex) => {
            return (
              <Chip
                key={`chip_hospitals_${hIndex}`}
                label={`${
                  typeof hosItem === 'string'
                    ? hosItem
                    : hosItem !== null
                    ? hosItem.hospital_code
                    : ''
                }`}
                variant='outlined'
                style={{ marginRight: 5, marginBottom: 10, marginTop: 5 }}
              />
            );
          })}
      </Grid>
      <Divider />
      <Grid item style={{ padding: 15 }}>
        <Typography display='inline' variant='body2' style={{ marginRight: 4 }}>
          Overrides :
        </Typography>
        {patternItem &&
          patternItem.overrides &&
          patternItem.overrides.length > 0 &&
          patternItem.overrides.map((overrideArray, ovrIndex) => {
            return (
              <Grid
                item
                key={`overridePattern_${ovrIndex}`}
                style={{ border: '1px solid #bdbdbd', margin: 5, padding: 10 }}
              >
                {overrideArray &&
                  overrideArray.map((arrayItem, arrIndex) => {
                    return (
                      <Chip
                        key={`overrideChip_${arrIndex}`}
                        label={`${displayTextInChip(arrayItem)}`}
                        variant='outlined'
                        style={{ marginRight: 5, marginBottom: 10 }}
                      />
                    );
                  })}
              </Grid>
            );
          })}
      </Grid>
    </Grid>
  );
}
