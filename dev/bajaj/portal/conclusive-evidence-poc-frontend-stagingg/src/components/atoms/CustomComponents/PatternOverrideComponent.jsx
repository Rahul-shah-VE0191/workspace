import React, { useState, useEffect, Fragment } from 'react';
import FormMultiSelect from '../FormComponents/FormMultiSelect';
import { useParams, useHistory } from 'react-router-dom';
import useApiFetch from '../../../hooks/useApiFetch';
import FormRadioDisplay from '../FormComponents/FormRadioDisplay';
import FormTextField from '../FormComponents/FormTextField';
import { map, uniq, compact } from 'lodash';
import { green, red } from '@material-ui/core/colors';

import FormMenu from '../FormComponents/FormMenu';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Checkbox,
  Stepper,
  Step,
  StepLabel,
  Typography,
  Grid,
  Chip,
  List,
  ListItem,
} from '@material-ui/core';
import EditIcon from '@material-ui/icons/Edit';
import DeleteIcon from '@material-ui/icons/Delete';
import { SmallLightTooltip } from '../../atoms/CustomComponents/ToolTipLight';
import Style from './style';
import DeleteDialog from '../../atoms/CustomComponents/DeleteDialog';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import {
  checkFieldHaveDataAndFilterAField,
  extractPatternOverrideForDB,
} from '../../../utils/helper';

function PatternOverrideComponent(props) {
  const { path = '', viewName = '', code = '' } = useParams();
  const apiFetch = useApiFetch();
  const history = useHistory();
  const {
    patternOverrideList,
    setPatternOverrideList,
    type,
    openOverride,
    setOpenOverride,
    setOverrideType,
    setOverridePath,
    overrideEditData,
  } = props;
  const [overrideList, setOverrideList] = useState([]);
  const [patternList, setPatternList] = useState([]);
  const [hospitalsData, setHospitalsData] = useState([]);
  const [open, setOpen] = React.useState(openOverride);
  const [activeStep, setActiveStep] = React.useState(0);
  const [skipped, setSkipped] = React.useState(new Set());

  useEffect(() => {
    if (props.type === 'CREATE') {
      const id =
        patternOverrideList && patternOverrideList.length > 0
          ? patternOverrideList[patternOverrideList.length - 1].id
          : 0;
      setOverrideList({
        id: id,
        hospitals: [],
        overrides: [],
      });
    }
  }, [props.type]);

  useEffect(() => {
    setOverrideList(overrideEditData);

    let patternData =
      (overrideEditData &&
        overrideEditData.overrides &&
        overrideEditData.overrides.length > 0 &&
        overrideEditData.overrides) ||
      [];
    const finalData = patternData.map((pItem, index) =>
      index === patternData.length - 1
        ? { id: index, pattern: pItem, active: true }
        : { id: index, pattern: pItem, active: false }
    );
    setHospitalsData({ hospitals: overrideEditData.hospitals } || []);
    setPatternList(finalData);
  }, [overrideEditData]);

  const steps = getSteps();
  const classes = Style();

  const isStepOptional = (step) => {
    return step === 1;
  };

  const isStepSkipped = (step) => {
    return skipped.has(step);
  };

  const handleReset = () => {
    setActiveStep(0);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };
  const handleClose = () => {
    setOpen(false);
    setOpenOverride(false);
  };
  function getSteps() {
    return ['Choose the list of hospitals ', 'Choose patterns'];
  }
  const handleNext = () => {
    let newSkipped = skipped;
    if (isStepSkipped(activeStep)) {
      newSkipped = new Set(newSkipped.values());
      newSkipped.delete(activeStep);
    }

    setActiveStep((prevActiveStep) => prevActiveStep + 1);
    setSkipped(newSkipped);
  };

  function getStepContent(step) {
    switch (step) {
      case 0:
        return (
          <HospitalOverride
            overrideList={overrideList}
            handleItemsSelect={handleItemsSelect}
            overrideEditData={overrideEditData}
            hospitalsData={hospitalsData}
          />
        );
      case 1:
        return (
          <PatternOverride
            patternList={patternList}
            setPatternList={setPatternList}
            overrideEditData={overrideEditData}
          />
        );
    }
  }

  const handleItemsSelect = (items, fieldName) => {
    let changedOverrideItem = { [`${fieldName}`]: items };
    setHospitalsData(changedOverrideItem);
  };

  const handleAddAndSave = (typeFlag) => {
    const patterns = patternList.map(
      (listItem) =>
        listItem &&
        listItem.pattern &&
        listItem.pattern.length > 0 &&
        listItem.pattern
    );

    const id =
      patternOverrideList && patternOverrideList.length > 0
        ? patternOverrideList[patternOverrideList.length - 1].id + 1
        : 0;

    const newData = {
      id: id,
      hospitals: hospitalsData.hospitals,
      overrides: compact(patterns),
    };

    setOverrideList(newData);
    if (typeFlag === 'add') {
      setPatternOverrideList([...patternOverrideList, newData]);
    } else {
      const result = patternOverrideList.map((pItem) =>
        pItem.id === overrideList.id ? newData : pItem
      );
      setPatternOverrideList(result);
    }
    setOverrideType('');
    setOverridePath('');
    setOpenOverride(false);
  };
  const handleViewSave = () => {
    const itemId = props.overrideEditData.id;
    let finalData = { ...props.viewData };
    const patterns = patternList.map(
      (listItem) =>
        listItem &&
        listItem.pattern &&
        listItem.pattern.length > 0 &&
        listItem.pattern
    );
    const newData = {
      id: itemId,
      hospitals: hospitalsData.hospitals,
      overrides: compact(patterns),
    };
    const result = patternOverrideList.map((pItem) =>
      pItem.id === itemId ? newData : pItem
    );
    setPatternOverrideList(result);

    finalData = checkFieldHaveDataAndFilterAField(
      finalData,
      'fk_clinical_unit',
      'id'
    );
    const patternOverrideData = extractPatternOverrideForDB(result);

    finalData = {
      ...finalData,
      patternOverridesForValues: patternOverrideData,
    };
    setOverrideType('');
    setOverridePath('');
    setOpenOverride(false);
    //console.log('finalData', finalData);
    const saveData = { method: 'PUT', data: JSON.stringify(finalData) };

    apiFetch(`/${path}/${code}`, saveData)
      .then((result) => {
        history.push(`/${path}/view/${code}`);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby='alert-dialog-title'
      aria-describedby='alert-dialog-description'
      fullWidth
      maxWidth={'md'}
      classes={{ paper: classes.paper }}
    >
      <DialogContent style={{ margin: 10 }}>
        <Stepper activeStep={activeStep}>
          {steps.map((label, index) => {
            const stepProps = {};
            const labelProps = {};
            const displayLabel = label;
            if (isStepOptional(index)) {
              labelProps.optional = (
                <Typography variant='caption'>Optional</Typography>
              );
            }
            if (isStepSkipped(index)) {
              stepProps.completed = false;
            }
            return (
              <Step key={label} {...stepProps}>
                <StepLabel>{displayLabel}</StepLabel>
              </Step>
            );
          })}
        </Stepper>
        {activeStep !== steps.length && (
          <Grid item style={{ marginLeft: 40 }}>
            {getStepContent(activeStep)}
          </Grid>
        )}
      </DialogContent>
      <DialogActions style={{ marginTop: 10 }}>
        <Fragment>
          <Grid item container direction='column' justify='space-around'>
            <Grid item>
              <Grid
                item
                className={classes.actionsContainer}
                container
                justify='flex-end'
                spacing={2}
              >
                {activeStep === steps.length && (
                  <Grid item>
                    <Button onClick={handleReset} className={classes.button}>
                      Reset
                    </Button>
                  </Grid>
                )}
                <Grid item>
                  <Button variant='contained' onClick={handleClose}>
                    Cancel
                  </Button>
                </Grid>
                {activeStep !== 0 && (
                  <Grid item>
                    <Button
                      disabled={activeStep === 0}
                      variant='contained'
                      onClick={handleBack}
                      color='default'
                    >
                      Back
                    </Button>
                  </Grid>
                )}
                <Grid item>
                  <Button
                    variant='contained'
                    color='primary'
                    disabled={
                      (hospitalsData &&
                        hospitalsData.hospitals &&
                        hospitalsData.hospitals.length <= 0) ||
                      (hospitalsData && !hospitalsData.hospitals)
                    }
                    onClick={
                      activeStep === steps.length - 1
                        ? type === 'CREATE'
                          ? () => handleAddAndSave('add')
                          : type === 'VIEW'
                          ? handleViewSave
                          : () => handleAddAndSave('edit')
                        : handleNext
                    }
                    className={classes.button}
                  >
                    {activeStep === steps.length - 1
                      ? type === 'CREATE'
                        ? 'Add'
                        : 'Save'
                      : 'Next'}
                  </Button>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Fragment>
      </DialogActions>
    </Dialog>
  );
}

export default PatternOverrideComponent;

function HospitalOverride(props) {
  const { handleItemsSelect, hospitalsData, overrideList, overrideEditData } =
    props;
  return (
    <Grid container spacing={2} style={{ width: '100%', marginTop: 10 }}>
      <Grid
        item
        container
        direction='row'
        style={{ marginBottom: 20, width: '60%' }}
      >
        <Grid item xs={12}>
          <FormMultiSelect
            id={`hospitals`}
            handleSelect={handleItemsSelect}
            displayValue={{ option1: 'hospital_code', option2: 'name' }}
            placeholder='Choose hospitals'
            selectionLimit={10}
            override={true}
            module={'hospitals'}
            field={'hospital_code'}
            disabled={false}
            selectedValue={
              hospitalsData &&
              hospitalsData.hospitals &&
              hospitalsData.hospitals.length > 0
                ? hospitalsData.hospitals
                : {}
            }
          />
        </Grid>
      </Grid>
    </Grid>
  );
}

function PatternOverride(props) {
  const { patternList, setPatternList, overrideEditData } = props;
  const [selectedData, setSelectedData] = useState([]);
  const [editType, setEditType] = useState('');
  const [stringRadioButton, setStringRadioButton] = useState('');
  const [stringSubPatternText, setStringSubPatternText] = React.useState('');
  const [notPresentFlag, setNotPresentFlag] = React.useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = React.useState(false);
  const [deleteId, setDeleteId] = React.useState();
  const [manualReset, setManualReset] = React.useState(0);
  const classes = Style();

  const overrideOptions = [
    'Name',
    'Value',
    'Unit',
    'Newline',
    'Whitespaces',
    'String',
  ];
  const valueOptions = [
    {
      id: 'number',
      name: 'Number',
    },
    {
      id: 'numberrange',
      name: 'Number Range',
    },
    {
      id: 'text',
      name: 'Text',
    },
  ];

  const handleCreatePattern = () => {
    const id =
      patternList && patternList.length > 0
        ? patternList[patternList.length - 1].id + 1
        : 0;
    const result = patternList.map((item) => ({ ...item, active: false }));
    setEditType('');
    setPatternList([...result, { id: id, pattern: [], active: true }]);
  };
  const handleDynamicFieldAdd = (id, fieldId, option) => {
    const selectedOption = option.toLowerCase();
    //const changedPatternList = patternList[id];
    let newItem = {};
    if (selectedOption === 'name') {
      newItem = { type: 'attributeName' };
    } else if (selectedOption === 'whitespaces') {
      newItem = { type: 'whiteSpaces' };
    } else if (selectedOption === 'unit') {
      newItem = { type: 'attributeUnit' };
    } else if (selectedOption === 'newline') {
      newItem = { type: 'newline' };
    } else if (selectedOption === 'value') {
      newItem = { type: 'valueExpression', pattern: [] };
    } else if (selectedOption === 'string') {
      newItem = { type: 'string' };
    }
    const changedPatternList = patternList[id];
    const subPatternid =
      changedPatternList &&
      changedPatternList.pattern &&
      changedPatternList.pattern.length > 0
        ? changedPatternList.pattern[changedPatternList.pattern.length - 1].id +
          1
        : 0;
    const addedSubPattern = {
      id: id,
      pattern: [
        ...changedPatternList.pattern,
        { ...newItem, id: subPatternid },
      ],
    };
    const result = patternList.map((item, index) =>
      item.id === id
        ? {
            ...item,
            id: id,
            pattern: [...item.pattern, { ...newItem, id: subPatternid }],
          }
        : item
    );
    setPatternList(result);
  };

  const handlesSubPatternDelete = (patternId, list, subPatternId) => {
    const newList = list.filter((item, index) => index !== subPatternId);
    const result = patternList.map((item, index) =>
      item.id === patternId
        ? { id: patternId, pattern: [...newList], active: true }
        : item
    );
    setPatternList(result);
  };

  const handleItemsSelect = (items) => {
    setSelectedData({ ...selectedData, ...items });
  };

  const handleInlineEditing = (value, index, patternIndex) => {
    setEditType(`${value}_${patternIndex}_${index}`);
  };

  const handleAddValue = (patternItem, patternId, subPatternId) => {
    setEditType('');
    const newItem = {
      ...patternItem,
      pattern: selectedData[`${patternItem.type}_${patternId}_${subPatternId}`],
    };

    const result = patternList.map((item) =>
      item.id === patternId
        ? {
            id: patternId,
            pattern: item.pattern.map((sitem, index) =>
              subPatternId === index
                ? { ...newItem, id: index }
                : { ...sitem, id: index }
            ),
            active: true,
          }
        : item
    );
    setPatternList(result);
  };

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
          ? `[ ${item.value} , ${
              item.shouldNotPresent && item.shouldNotPresent === true
                ? 'not present'
                : 'present'
            }]`
          : ''
        : '';
    return `${setDisplayValue(item.type)} ${patternString} `;
  };

  const handleStringRadioButtonChange = (value) => {
    setStringRadioButton(value);
  };

  const handleAddString = (patternItem, patternId, subPatternId) => {
    setEditType('');
    const newItem = {
      ...patternItem,
      ...{
        id: patternId,
        shouldNotPresent: notPresentFlag,
        [`${stringRadioButton}`]: stringSubPatternText,
      },
    };

    const result = patternList.map((item) =>
      item.id === patternId
        ? {
            id: patternId,
            pattern: item.pattern.map((sitem, index) =>
              subPatternId === index
                ? { ...newItem, id: index }
                : { ...sitem, id: index }
            ),
            active: true,
          }
        : item
    );

    setPatternList(result);
    setStringRadioButton('');
    setNotPresentFlag(false);
    setStringSubPatternText('');
  };

  const handleEditClick = (e, item) => {
    e.preventDefault();

    const result = patternList.map((listItem) =>
      listItem.id === item.id
        ? { ...listItem, active: true }
        : { ...listItem, active: false }
    );
    setPatternList(result);
  };

  const handleDeleteClick = (e, item) => {
    e.preventDefault();
    setOpenDeleteDialog(true);
    setDeleteId(item.id);
  };

  const handleRemoveClick = (id) => {
    const result = patternList.filter((item) => item.id !== id);
    const finalResult = result.map((item, index) =>
      index === result.length - 1
        ? { ...item, id: index, active: true }
        : { ...item, id: index }
    );
    setPatternList(finalResult);
  };
  const fetchPattern = (items) => {
    let newitems = [];
    items.map((val) => {
      newitems = [
        ...newitems,
        ...valueOptions.filter((vItem) => vItem.id === val),
      ];
    });

    return newitems;
  };

  const handleOnDragEnd = (result) => {
    const items = patternList;
    //  console.log('items', items);
    if (
      result &&
      result.source &&
      result.source.index !== null &&
      result.source.index !== undefined &&
      result.destination &&
      result.destination.index !== null
    ) {
      const [reorderedItem] = items.splice(result.source.index, 1);

      items.splice(result.destination.index, 0, reorderedItem);

      setManualReset(
        `${
          manualReset === `${result.source.index}_0`
            ? `${result.source.index}_1`
            : `${result.source.index}_0`
        }`
      );
    }
    const resultItems = items.map((item, index) => ({ ...item, id: index }));
    setPatternList(resultItems);
  };
  return (
    <Grid container spacing={2} style={{ width: '100%', marginTop: 10 }}>
      <Grid item xs={12} container direction='row' justify='flex-end'>
        <Button
          variant='contained'
          color='primary'
          onClick={handleCreatePattern}
        >
          Create Pattern
        </Button>
      </Grid>

      <DragDropContext onDragEnd={handleOnDragEnd}>
        <Droppable droppableId='characters'>
          {(provided) => (
            <Grid item xs={12} id={'displayList'}>
              <List
                className='characters'
                {...provided.droppableProps}
                ref={provided.innerRef}
              >
                {patternList &&
                  patternList.map((item, patternIndex) => {
                    const selectedOption =
                      item && item.pattern
                        ? uniq(map(item.pattern, 'type'))
                        : [];

                    return (
                      <Draggable
                        key={`${patternIndex}_${manualReset}`}
                        draggableId={`overridePattern_${patternIndex}`}
                        index={patternIndex}
                      >
                        {(provided) => (
                          <ListItem
                            ref={provided.innerRef}
                            id={item.id}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                          >
                            <Grid
                              item
                              xs={12}
                              container
                              direction='row'
                              style={{
                                border: `${
                                  item.active === true
                                    ? '2px solid #3f51b5'
                                    : '1px solid #bdbdbd'
                                }`,
                                borderRadius: `${
                                  item.active === true ? '5px' : '0px'
                                }`,
                                marginBottom: 10,
                              }}
                              key={`patternItem_${patternIndex}`}
                            >
                              <Fragment>
                                {item.active === false && (
                                  <Grid
                                    item
                                    style={{ marginRight: 10, marginTop: 13 }}
                                  >
                                    <SmallLightTooltip
                                      title={`Edit Pattern`}
                                      placement='bottom'
                                    >
                                      <EditIcon
                                        onClick={(e) =>
                                          patternList.length > 0 &&
                                          handleEditClick(e, item)
                                        }
                                        style={{ color: green[500] }}
                                      />
                                    </SmallLightTooltip>
                                  </Grid>
                                )}
                                {patternList && patternList.length > 1 && (
                                  <Grid
                                    item
                                    style={{ marginRight: 5, marginTop: 13 }}
                                  >
                                    <SmallLightTooltip
                                      title={`Delete Pattern`}
                                      placement='bottom'
                                    >
                                      <DeleteIcon
                                        onClick={(e) =>
                                          patternList.length > 1 &&
                                          handleDeleteClick(e, item)
                                        }
                                        style={{ color: red[500] }}
                                      />
                                    </SmallLightTooltip>
                                  </Grid>
                                )}
                              </Fragment>

                              <Grid item xs>
                                <Grid item xs={12} container direction='row'>
                                  {item &&
                                    item.pattern &&
                                    item.pattern.map(
                                      (patternItem, subPatternIndex) => {
                                        return (
                                          <Grid
                                            item
                                            style={{
                                              marginTop: 10,
                                              marginBottom: 10,
                                              marginRight: 10,
                                            }}
                                            key={`subPattern_${subPatternIndex}`}
                                          >
                                            {patternItem.type ===
                                              'valueExpression' &&
                                            editType ===
                                              `valueExpression_${patternIndex}_${subPatternIndex}` ? (
                                              <Fragment>
                                                <Grid
                                                  item
                                                  container
                                                  direction='row'
                                                  style={{
                                                    border: '1px solid #bdbdbd',
                                                    padding: 10,
                                                  }}
                                                >
                                                  <Grid
                                                    item
                                                    style={{
                                                      minWidth: 170,
                                                      marginRight: 10,
                                                    }}
                                                  >
                                                    <FormMultiSelect
                                                      id={`${patternItem.type}_${patternIndex}_${subPatternIndex}`}
                                                      handleSelect={
                                                        handleItemsSelect
                                                      }
                                                      displayValue={'name'}
                                                      placeholder='Choose Value'
                                                      selectionLimit={10}
                                                      module={
                                                        'clinicalAttribute'
                                                      }
                                                      manualOption={true}
                                                      size={'small'}
                                                      // filterUsingID={true}
                                                      selectedData={
                                                        setSelectedData
                                                      }
                                                      optionsData={valueOptions}
                                                      manualFilterField={'id'}
                                                      //returnValue={'ALL'}
                                                      selectedValue={
                                                        patternItem &&
                                                        patternItem.pattern
                                                          ? patternItem.pattern
                                                          : {}
                                                      }
                                                    />
                                                  </Grid>
                                                  <Grid item>
                                                    <Button
                                                      variant='contained'
                                                      onClick={() =>
                                                        handleAddValue(
                                                          patternItem,
                                                          patternIndex,
                                                          subPatternIndex
                                                        )
                                                      }
                                                    >
                                                      Add Value
                                                    </Button>
                                                  </Grid>
                                                </Grid>
                                              </Fragment>
                                            ) : patternItem.type === 'string' &&
                                              editType ===
                                                `string_${patternIndex}_${subPatternIndex}` ? (
                                              <Grid
                                                item
                                                container
                                                direction='column'
                                                style={{
                                                  marginLeft: 5,
                                                  border: '1px solid #bdbdbd',
                                                  padding: 10,
                                                }}
                                              >
                                                <Grid
                                                  item
                                                  container
                                                  direction='row'
                                                >
                                                  <FormRadioDisplay
                                                    radioButtonState={
                                                      stringRadioButton
                                                    }
                                                    handleRadioButtonChange={
                                                      handleStringRadioButtonChange
                                                    }
                                                    radioButtonId={'length'}
                                                    radioText='Length'
                                                  />
                                                  <FormRadioDisplay
                                                    radioButtonState={
                                                      stringRadioButton
                                                    }
                                                    handleRadioButtonChange={
                                                      handleStringRadioButtonChange
                                                    }
                                                    radioButtonId={'value'}
                                                    radioText='Fixed'
                                                  />
                                                </Grid>
                                                <StringSubpatternOverride
                                                  stringSubPatternText={
                                                    stringSubPatternText
                                                  }
                                                  setStringSubPatternText={
                                                    setStringSubPatternText
                                                  }
                                                  stringType={stringRadioButton}
                                                  notPresentFlag={
                                                    notPresentFlag
                                                  }
                                                  setNotPresentFlag={
                                                    setNotPresentFlag
                                                  }
                                                />
                                                <Grid
                                                  container
                                                  item
                                                  justify='flex-end'
                                                >
                                                  <Button
                                                    onClick={() =>
                                                      handleAddString(
                                                        patternItem,
                                                        patternIndex,
                                                        subPatternIndex
                                                      )
                                                    }
                                                    variant='contained'
                                                    color='primary'
                                                  >
                                                    Add String
                                                  </Button>
                                                </Grid>
                                              </Grid>
                                            ) : (
                                              <Chip
                                                label={`${displayTextInChip(
                                                  patternItem
                                                )}`}
                                                variant='outlined'
                                                onClick={
                                                  item.active === true
                                                    ? () =>
                                                        handleInlineEditing(
                                                          patternItem.type,
                                                          subPatternIndex,
                                                          patternIndex
                                                        )
                                                    : undefined
                                                }
                                                onDelete={
                                                  item.active === true
                                                    ? () =>
                                                        handlesSubPatternDelete(
                                                          patternIndex,
                                                          item.pattern,
                                                          subPatternIndex
                                                        )
                                                    : undefined
                                                }
                                              ></Chip>
                                            )}
                                          </Grid>
                                        );
                                      }
                                    )}
                                </Grid>
                                <DeleteDialog
                                  passID={true}
                                  openDialog={openDeleteDialog}
                                  setOpenDialog={setOpenDeleteDialog}
                                  handleConfirm={handleRemoveClick}
                                  id={deleteId}
                                />
                              </Grid>
                              {item.active === true && (
                                <Grid item>
                                  <FormMenu
                                    options={overrideOptions}
                                    handleMenuItemClick={handleDynamicFieldAdd}
                                    id={patternIndex}
                                    fieldId={`patternMenu_${patternIndex}`}
                                    disabled={false}
                                    manualIcon={true}
                                    selectedOption={selectedOption || []}
                                  />
                                </Grid>
                              )}
                            </Grid>
                          </ListItem>
                        )}
                      </Draggable>
                    );
                  })}
                {provided.placeholder}
              </List>
            </Grid>
          )}
        </Droppable>
      </DragDropContext>
    </Grid>
  );
}

function StringSubpatternOverride(props) {
  const {
    stringSubPatternText,
    setStringSubPatternText,
    stringType,
    notPresentFlag,
    setNotPresentFlag,
  } = props;
  return (
    <Grid item container direction='column'>
      {stringType.length > 0 && (
        <Grid item styke={{ marginLeft: 5 }}>
          <FormTextField
            id={`${stringType}`}
            placeholder={`Enter ${stringType}`}
            inputValue={stringSubPatternText}
            setInputValue={setStringSubPatternText}
          />
        </Grid>
      )}
      <Grid item>
        <Checkbox
          checked={notPresentFlag}
          color='primary'
          onChange={() => setNotPresentFlag(!notPresentFlag)}
          inputProps={{ 'aria-label': 'primary checkbox' }}
        />
        <Typography variant='subtitle2' display='inline'>
          Should not present
        </Typography>
      </Grid>
    </Grid>
  );
}
