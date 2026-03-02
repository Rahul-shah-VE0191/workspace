import React, { Fragment, useState, useEffect } from 'react';
import FormMultiSelect from '../FormComponents/FormMultiSelect';
import { useParams, useHistory } from 'react-router-dom';
import useApiFetch from '../../../hooks/useApiFetch';
import {
  extractOverridesValue,
  checkCanAddOverride,
  checkFieldHaveDataAndFilterAField,
  findDifferencesForOverrides,
} from '../../../utils/helper';

import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Stepper,
  Step,
  Box,
  StepLabel,
  Typography,
  Grid,
  List,
  ListItem,
  Chip,
} from '@material-ui/core';
import DeleteIcon from '@material-ui/icons/Delete';
import Radio from '@material-ui/core/Radio';
import { green, red } from '@material-ui/core/colors';
import Style, { chipColorTheme } from './style';
import { ThemeProvider } from '@material-ui/styles';

function OverrideComponent(props) {
  const { path = '', viewName = '', code = '' } = useParams();
  const apiFetch = useApiFetch();
  const history = useHistory();
  const {
    openOverride,
    setOpenOverride,
    attributeName = '',
    accordionOverrideList,
    setAccordionOverrideList,
    type,
  } = props;
  const [open, setOpen] = React.useState(openOverride);
  const [activeStep, setActiveStep] = React.useState(0);
  const [skipped, setSkipped] = React.useState(new Set());
  const [overrideData, setOverrideData] = React.useState(
    {
      id: props.overrideEditData && props.overrideEditData.id,
      ...(props.overrideEditData && props.overrideEditData.overrides),
    } || {
      hospitals: [],
      procedures: [],
      override_value: [],
      exclude_document_headers: [],
    }
  );

  const [overrideEditCopyData, setOverrideEditCopyData] = React.useState([]);
  const displayData = [
    'Hospitals',
    'Procedures',
    'Documents',
    'Documents to exclude',
  ];
  const displayFieldName = [
    'hospitals',
    'procedures',
    'override_value',
    'exclude_document_headers',
  ];
  const [hospitalradioSelected, setHospitalRadioSelected] = useState(
    overrideData && overrideData.hospitals && overrideData.hospitals.length > 0
      ? 'hospitalradio2'
      : 'hospitalradio1'
  );
  const [procedureradioSelected, setprocedureRadioSelected] = useState(
    overrideData &&
      overrideData.procedures &&
      overrideData.procedures.length > 0
      ? 'procedureradio2'
      : 'procedureradio1'
  );

  useEffect(() => {
    if (props.type === 'CREATE') {
      setOverrideData({
        hospitals: [],
        procedures: [],
        override_value: [],
        exclude_document_headers: [],
      });
    }
  }, [props.type]);

  const steps = getSteps();
  const classes = Style();

  const isStepOptional = (step) => {
    return step === 1;
  };

  const isStepSkipped = (step) => {
    return skipped.has(step);
  };

  const handleNext = () => {
    let newSkipped = skipped;
    if (isStepSkipped(activeStep)) {
      newSkipped = new Set(newSkipped.values());
      newSkipped.delete(activeStep);
    }

    setActiveStep((prevActiveStep) => prevActiveStep + 1);
    setSkipped(newSkipped);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleSkip = () => {
    if (!isStepOptional(activeStep)) {
      // You probably want to guard against something like this,
      // it should never occur unless someone's actively trying to break something.
      throw new Error("You can't skip a step that isn't optional.");
    }

    setActiveStep((prevActiveStep) => prevActiveStep + 1);
    setSkipped((prevSkipped) => {
      const newSkipped = new Set(prevSkipped.values());
      newSkipped.add(activeStep);
      return newSkipped;
    });
  };

  const handleReset = () => {
    setActiveStep(0);
  };

  const handleClose = () => {
    setOpen(false);
    setOpenOverride(false);
  };

  const handleItemsSelect = (items, fieldName) => {
    let changedOverrideItem = { ...overrideData, [`${fieldName}`]: items };

    const differences = findDifferencesForOverrides(
      changedOverrideItem,
      props.overrideSavedData[overrideData.id]
    );

    changedOverrideItem = { ...changedOverrideItem, ...differences };
    setOverrideData(changedOverrideItem);
  };

  const handleAdd = () => {
    let finalData = { ...overrideData };
    const overrideListId =
      accordionOverrideList && accordionOverrideList.length > 0
        ? accordionOverrideList[accordionOverrideList.length - 1].id + 1
        : 0;
    if (hospitalradioSelected === 'hospitalradio1') {
      finalData = { ...finalData, hospitals: [] };
    }

    if (procedureradioSelected === 'procedureradio1') {
      finalData = { ...finalData, procedures: [] };
    }
    const newOverrideItem = { id: overrideListId, overrides: finalData };

    setOpen(false);
    setOpenOverride(false);
    setAccordionOverrideList([...accordionOverrideList, newOverrideItem]);
  };

  const handleSave = () => {
    const itemId = props.overrideEditData.id;
    let finalData = { ...overrideData };
    if (hospitalradioSelected === 'hospitalradio1') {
      finalData = { ...finalData, hospitals: [] };
    }

    if (procedureradioSelected === 'procedureradio1') {
      finalData = { ...finalData, procedures: [] };
    }

    let changedOverrideItem = { id: itemId, overrides: finalData };

    const differences = findDifferencesForOverrides(
      changedOverrideItem,
      props.overrideSavedData[itemId]
    );
    changedOverrideItem = { ...changedOverrideItem, ...differences };

    const newOverrideList = accordionOverrideList.map((item) =>
      item.id === itemId ? changedOverrideItem : item
    );
    setOpen(false);
    setOpenOverride(false);
    setAccordionOverrideList(newOverrideList);
  };

  const handleViewSave = () => {
    const itemId = props.overrideEditData.id;
    let finalData = { ...props.viewData };
    let finalOverrideData = { ...overrideData };
    if (hospitalradioSelected === 'hospitalradio1') {
      finalOverrideData = { ...finalOverrideData, hospitals: [] };
    }

    if (procedureradioSelected === 'procedureradio1') {
      finalOverrideData = { ...finalOverrideData, procedures: [] };
    }

    let changedOverrideItem = { id: itemId, overrides: finalOverrideData };

    const differences = findDifferencesForOverrides(
      changedOverrideItem,
      props.overrideSavedData[itemId]
    );

    changedOverrideItem = { ...changedOverrideItem, ...differences };

    const newOverrideList = accordionOverrideList.map((item) =>
      item.id === itemId ? changedOverrideItem : item
    );

    setAccordionOverrideList(newOverrideList);
    const addOverrides = checkCanAddOverride(newOverrideList);
    setOpen(false);
    setOpenOverride(false);

    finalData = checkFieldHaveDataAndFilterAField(
      finalData,
      'fk_clinical_unit',
      'id'
    );

    if (addOverrides === true) {
      finalData = {
        ...finalData,
        overrides: extractOverridesValue(newOverrideList, [
          'hospitals',
          'procedures',
          'override_value',
          'exclude_document_headers',
        ]),
      };
    }

    const saveData = { method: 'PUT', data: JSON.stringify(finalData) };

    apiFetch(`/${path}/${code}`, saveData)
      .then((result) => {
        history.push(`/${path}/view/${code}`);
      })
      .catch((error) => {
        console.log(error);
      });
  };
  function getSteps() {
    return [
      'Choose the list of hospitals for which the override is applicable',
      'Choose the list of procedures for which the override is applicable',
      `Choose the order of documents  from which  the  attributes should be extracted`,
      `Choose the document headers that has to be excluded from which  the  attributes should be extracted`,
    ];
  }
  function getStepContent(step) {
    switch (step) {
      case 0:
        return (
          <HospitalOverride
            overrideData={overrideData}
            handleItemsSelect={handleItemsSelect}
            setAccordionOverrideList={setAccordionOverrideList}
            accordionOverrideList={accordionOverrideList}
            hospitalradioSelected={hospitalradioSelected}
            setHospitalRadioSelected={setHospitalRadioSelected}
            type={type}
          />
        );
      case 1:
        return (
          <ProcedureOverride
            overrideData={overrideData}
            handleItemsSelect={handleItemsSelect}
            setAccordionOverrideList={setAccordionOverrideList}
            accordionOverrideList={accordionOverrideList}
            type={type}
            procedureradioSelected={procedureradioSelected}
            setprocedureRadioSelected={setprocedureRadioSelected}
          />
        );
      case 2:
        return (
          <DocumentOverride
            overrideData={overrideData}
            handleItemsSelect={handleItemsSelect}
            setOverrideData={setOverrideData}
            overrideSavedData={props.overrideSavedData || []}
            setAccordionOverrideList={setAccordionOverrideList}
            type={type}
            accordionOverrideList={accordionOverrideList}
            overrideObjectName={'override_value'}
          />
        );
      case 3:
        return (
          <DocumentOverride
            overrideData={overrideData}
            handleItemsSelect={handleItemsSelect}
            setOverrideData={setOverrideData}
            overrideSavedData={props.overrideSavedData || []}
            setAccordionOverrideList={setAccordionOverrideList}
            type={type}
            accordionOverrideList={accordionOverrideList}
            overrideObjectName={'exclude_document_headers'}
          />
        );

      default:
        return (
          <HospitalOverride
            overrideData={overrideData}
            handleItemsSelect={handleItemsSelect}
          />
        );
    }
  }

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
            const displayLabel =
              activeStep === index
                ? label
                : `${displayData[index]} ${
                    overrideData &&
                    overrideData[`${displayFieldName[index]}`] &&
                    overrideData[`${displayFieldName[index]}`].length > 0
                      ? '( ' +
                        overrideData[`${displayFieldName[index]}`].length +
                        ' )'
                      : ''
                  } `;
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
                  <Button
                    variant='contained'
                    color='default'
                    onClick={handleClose}
                  >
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
                      activeStep === steps.length - 1
                        ? overrideData &&
                          overrideData.override_value &&
                          overrideData.override_value.length > 0
                          ? false
                          : true
                        : false
                    }
                    onClick={
                      activeStep === steps.length - 1
                        ? type === 'CREATE'
                          ? handleAdd
                          : type === 'VIEW'
                          ? handleViewSave
                          : handleSave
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

export default OverrideComponent;

function HospitalOverride(props) {
  const {
    overrideData,
    handleItemsSelect,
    setAccordionOverrideList,
    type,
    hospitalradioSelected,
    setHospitalRadioSelected,
  } = props;

  const handleRadioButtonChange = (value) => {
    setHospitalRadioSelected(value);
  };
  const classes = Style();
  return (
    <Grid container spacing={2} style={{ width: '100%', marginTop: 10 }}>
      <Grid item>
        <Radio
          checked={hospitalradioSelected === 'hospitalradio1'}
          onChange={() => handleRadioButtonChange('hospitalradio1')}
          value='hospitalradio1'
          classes={{ root: classes.radio, checked: classes.checked }}
          inputProps={{ 'aria-label': 'hospitalradio1' }}
        />
        <Typography variant='body2' style={{ marginLeft: 10 }} display='inline'>
          All
        </Typography>
      </Grid>
      <Grid
        item
        container
        direction='row'
        style={{ marginBottom: 20, width: '60%' }}
      >
        <Grid item>
          <Radio
            checked={hospitalradioSelected === 'hospitalradio2'}
            onChange={() => handleRadioButtonChange('hospitalradio2')}
            value='hospitalradio2'
            classes={{ root: classes.radio, checked: classes.checked }}
            inputProps={{ 'aria-label': 'hospitalradio2' }}
          />
        </Grid>
        <Grid item xs={10}>
          <FormMultiSelect
            id={`hospitals`}
            handleSelect={handleItemsSelect}
            displayValue={{ option1: 'hospital_code', option2: 'name' }}
            placeholder='Choose hospitals'
            selectionLimit={10}
            manualFilter={false}
            //manualFilterField={'hospital_code'}
            override={true}
            type={type}
            module={'hospitals'}
            field={'hospital_code'}
            disabled={hospitalradioSelected === 'hospitalradio1'}
            setAccordionOverrideList={setAccordionOverrideList}
            selectedValue={
              overrideData &&
              overrideData.hospitals &&
              overrideData.hospitals.length > 0
                ? overrideData.hospitals
                : {}
            }
          />
        </Grid>
      </Grid>
      {overrideData &&
        overrideData.deleted &&
        overrideData.deleted['hospitals'] &&
        overrideData.deleted['hospitals'].length > 0 && (
          <Grid item xs={12}>
            <Typography
              variant='body2'
              gutterBottom
              style={{ opacity: 0.7, fontWeight: 500 }}
            >
              Removed
            </Typography>
            {overrideData &&
              overrideData.deleted &&
              overrideData.deleted['hospitals'] &&
              overrideData.deleted['hospitals'].map((data, index) => {
                return (
                  <ChipDisplayForOverride
                    data={data}
                    dataAdded={false}
                    fieldName={'hospital_code'}
                    index={index}
                  />
                );
              })}
          </Grid>
        )}

      {overrideData &&
        overrideData.added &&
        overrideData.added['hospitals'] &&
        overrideData.added['hospitals'].length > 0 && (
          <Grid item xs={12}>
            <Typography
              variant='body2'
              gutterBottom
              style={{ opacity: 0.7, fontWeight: 500 }}
            >
              Added
            </Typography>
            {overrideData &&
              overrideData.added &&
              overrideData.added['hospitals'] &&
              overrideData.added['hospitals'].map((data, index) => {
                return (
                  <ChipDisplayForOverride
                    key={`hospital_chip_${index}`}
                    data={data}
                    dataAdded={true}
                    fieldName={'hospital_code'}
                    index={index}
                  />
                );
              })}
          </Grid>
        )}
    </Grid>
  );
}

function ProcedureOverride(props) {
  const {
    overrideData,
    handleItemsSelect,
    type,
    setAccordionOverrideList,
    procedureradioSelected,
    setprocedureRadioSelected,
  } = props;

  const classes = Style();
  const handleRadioButtonChange = (value) => {
    setprocedureRadioSelected(value);
  };
  return (
    <Grid container spacing={2} style={{ width: '100%', marginTop: 10 }}>
      <Grid item>
        <Radio
          checked={procedureradioSelected === 'procedureradio1'}
          onChange={() => handleRadioButtonChange('procedureradio1')}
          value='procedureradio1'
          classes={{ root: classes.radio, checked: classes.checked }}
          inputProps={{ 'aria-label': 'procedureradio1' }}
        />
        <Typography variant='body2' style={{ marginLeft: 10 }} display='inline'>
          All
        </Typography>
      </Grid>
      <Grid item container style={{ width: '60%', marginBottom: 20 }}>
        <Grid item>
          <Radio
            checked={procedureradioSelected === 'procedureradio2'}
            onChange={() => handleRadioButtonChange('procedureradio2')}
            value='procedureradio2'
            classes={{ root: classes.radio, checked: classes.checked }}
            inputProps={{ 'aria-label': 'procedureradio2' }}
          />
        </Grid>
        <Grid item xs={10}>
          <FormMultiSelect
            id={`procedures`}
            handleSelect={handleItemsSelect}
            displayValue={{ option1: 'procedure_code', option2: 'name' }}
            placeholder='Choose procedures'
            selectionLimit={10}
            manualFilter={false}
            type={type}
            disabled={procedureradioSelected === 'procedureradio1'}
            setAccordionOverrideList={setAccordionOverrideList}
            // manualFilterField={'name'}
            override={true}
            module={'procedures'}
            field={'procedure_code'}
            selectedValue={
              overrideData &&
              overrideData.procedures &&
              overrideData.procedures.length > 0
                ? overrideData.procedures
                : {}
            }
          />
        </Grid>
      </Grid>
      {overrideData &&
        overrideData.deleted &&
        overrideData.deleted['procedures'] &&
        overrideData.deleted['procedures'].length > 0 && (
          <Grid item xs={12}>
            <Typography
              variant='body2'
              gutterBottom
              style={{ opacity: 0.7, fontWeight: 500 }}
            >
              Removed
            </Typography>
            {overrideData &&
              overrideData.deleted &&
              overrideData.deleted['procedures'] &&
              overrideData.deleted['procedures'].map((data, index) => {
                return (
                  <ChipDisplayForOverride
                    data={data}
                    dataAdded={false}
                    fieldName={'procedure_code'}
                    index={index}
                  />
                );
              })}
          </Grid>
        )}

      {overrideData &&
        overrideData.added &&
        overrideData.added['procedures'] &&
        overrideData.added['procedures'].length > 0 && (
          <Grid item xs={12}>
            <Typography
              variant='body2'
              gutterBottom
              style={{ opacity: 0.7, fontWeight: 500 }}
            >
              Added
            </Typography>
            {overrideData &&
              overrideData.added &&
              overrideData.added['procedures'] &&
              overrideData.added['procedures'].map((data, index) => {
                return (
                  <ChipDisplayForOverride
                    data={data}
                    dataAdded={true}
                    fieldName={'procedure_code'}
                    index={index}
                  />
                );
              })}
          </Grid>
        )}
    </Grid>
  );
}
function DocumentOverride(props) {
  const {
    overrideData,
    handleItemsSelect,
    setOverrideData,
    type,
    overrideObjectName,
  } = props;
  const [manualReset, setManualReset] = useState('0');

  const handleOnDragEnd = (result) => {
    const items = overrideData && overrideData[overrideObjectName];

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
    setOverrideData({ ...overrideData, [`${overrideObjectName}`]: items });
  };

  const handleDocumentDelete = (delIndex) => {
    const filteredDocument =
      overrideData &&
      overrideData[overrideObjectName] &&
      overrideData[overrideObjectName].filter(
        (value, index) => Number(index) !== Number(delIndex)
      );
    let changedOverrideItem = {
      ...overrideData,
      [`${overrideObjectName}`]: filteredDocument,
    };
    //setOverrideData({ ...overrideData, override_value: filteredDocument });

    const differences = findDifferencesForOverrides(
      changedOverrideItem,
      props.overrideSavedData[overrideData.id]
    );

    changedOverrideItem = { ...changedOverrideItem, ...differences };
    setOverrideData(changedOverrideItem);
  };

  return (
    <Grid container spacing={1} style={{ width: '60%', marginTop: 10 }}>
      <Grid item xs={12}>
        <FormMultiSelect
          id={`${overrideObjectName}`}
          handleSelect={handleItemsSelect}
          displayValue={'name'}
          size={'small'}
          placeholder={
            overrideData &&
            overrideData[overrideObjectName] &&
            overrideData[overrideObjectName].length > 0
              ? ''
              : 'Choose documents'
          }
          selectionLimit={10}
          //manualFilter={false}
          override={true}
          manualFilterField={'name'}
          module={'document'}
          multiuseFlag={overrideObjectName}
          selectedOptionEmpty={true}
          field={'name'}
          renderTags={() => null}
          type={type}
          selectedValue={
            overrideData &&
            overrideData[overrideObjectName] &&
            overrideData[overrideObjectName].length > 0
              ? overrideData[overrideObjectName]
              : {}
          }
        />
        {overrideObjectName === 'override_value' && (
          <Typography variant='caption'>{`${
            overrideData &&
            overrideData[overrideObjectName] &&
            overrideData[overrideObjectName].length > 0
              ? `Total Documents :${overrideData[overrideObjectName].length} `
              : '*Override Value cant be empty.'
          }`}</Typography>
        )}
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
                {overrideData &&
                  overrideData[overrideObjectName] &&
                  overrideData[overrideObjectName].map(
                    (value, overrideIndex) => {
                      return (
                        <Draggable
                          key={`${overrideIndex}_${manualReset}`}
                          draggableId={`document_${overrideIndex}`}
                          index={overrideIndex}
                        >
                          {(provided) => (
                            <ListItem
                              ref={provided.innerRef}
                              id={value.id}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                            >
                              <Grid
                                item
                                container
                                direction='row'
                                justify='space-between'
                                style={{ marginBottom: 5 }}
                              >
                                <Grid item>
                                  <Typography
                                    variant='body2'
                                    style={{
                                      color: `${
                                        overrideData &&
                                        overrideData.added &&
                                        overrideData.added[
                                          overrideObjectName
                                        ] &&
                                        overrideData.added[
                                          overrideObjectName
                                        ].includes(
                                          typeof value === 'string'
                                            ? value
                                            : value.name
                                        )
                                          ? green[500]
                                          : ''
                                      }`,
                                    }}
                                  >
                                    {typeof value === 'string'
                                      ? value
                                      : value.name}
                                  </Typography>
                                </Grid>
                                <Grid item>
                                  <DeleteIcon
                                    style={{
                                      color: red[500],
                                      cursor: 'pointer',
                                    }}
                                    onClick={() =>
                                      handleDocumentDelete(overrideIndex)
                                    }
                                  />
                                </Grid>
                                <Grid item xs={12}>
                                  <Divider />
                                </Grid>
                              </Grid>
                            </ListItem>
                          )}
                        </Draggable>
                      );
                    }
                  )}
                {provided.placeholder}
              </List>
            </Grid>
          )}
        </Droppable>
      </DragDropContext>
      {overrideData &&
        overrideData.deleted &&
        overrideData.deleted[overrideObjectName] &&
        overrideData.deleted[overrideObjectName].length > 0 && (
          <Grid item xs={12}>
            <Typography
              variant='body2'
              gutterBottom
              style={{ opacity: 0.7, fontWeight: 500 }}
            >
              Removed
            </Typography>
            {overrideData &&
              overrideData.deleted &&
              overrideData.deleted[overrideObjectName] &&
              overrideData.deleted[overrideObjectName].map((data, index) => {
                return (
                  <ChipDisplayForOverride
                    data={data}
                    dataAdded={false}
                    fieldName={'name'}
                    index={index}
                  />
                );
              })}
          </Grid>
        )}
    </Grid>
  );
}

function ChipDisplayForOverride(props) {
  const { data, fieldName, dataAdded, index } = props;
  const classes = Style();
  return (
    <Fragment key={`${data}_${index}`}>
      <ThemeProvider theme={chipColorTheme}>
        <Chip
          size='small'
          label={`${typeof data === 'string' ? data : data[fieldName]}`}
          color={`${dataAdded === true ? 'primary' : 'secondary'}`}
          variant='outlined'
          style={{
            marginRight: 10,
            marginBottom: 10,
          }}
          className={classes.overridesChipdisplay}
        ></Chip>
      </ThemeProvider>
    </Fragment>
  );
}
