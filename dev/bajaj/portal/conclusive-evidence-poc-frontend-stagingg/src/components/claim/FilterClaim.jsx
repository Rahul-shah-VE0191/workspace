import React, { Fragment, useState, useEffect } from 'react';
import Moment from 'moment';
import FormMultiSelect from '../atoms/FormComponents/FormMultiSelect';
import FormButton from '../atoms/FormComponents/FormButton';
import FormDateFilter from '../atoms/FormComponents/FormDateFilter';
import AddIcon from '@material-ui/icons/Add';
import RemoveIcon from '@material-ui/icons/Remove';
import { Typography, Grid, Checkbox, IconButton } from '@material-ui/core';
import useApiFetch from '../../hooks/useApiFetch';
import {
  CacheDispatchContext,
} from '../../context/cache-context';
import { AuthContext } from '../../context/auth-context';

function FilterClaim(props) {
  const apiFetch = useApiFetch();
  const auth = React.useContext(AuthContext);
  const cacheDispatch = React.useContext(CacheDispatchContext);
  const [fromDate, setFromDate] = useState(
    Moment(new Date()).format('YYYY-MM-DD')
  );
  const [toDate, setToDate] = useState(Moment(new Date()).format('YYYY-MM-DD'));
  const [selectedData, setSelectedData] = useState([]);
  //const [reportedMonth, setReportedMonth] = useState('');
  const [error, setError] = React.useState(false);
  const [checkedValue, setCheckedValue] = useState({
    ACCEPTED: false,
    REJECTED: false,
    QUERY: false,
    SUSPENDED: false,
  });
  const [displayIfAdjudicated, setDisplayIfAdjudicated] = useState(false);
  const [resetFilter, setResetFilter] = useState(false);
  const [showFilter, setShowFilter] = React.useState(false);
  const adjudicationResultData = [
    { id: 1, name: 'Accepted', value: 'ACCEPTED' },
    { id: 2, name: 'Rejected', value: 'REJECTED' },
    { id: 3, name: 'Query', value: 'QUERY' },
    { id: 4, name: 'Suspended', value: 'SUSPENDED' },
  ];
  const statusData = [
    { id: 'ADJUDICATED', name: 'Adjudicated', value: 'ADJUDICATED' },
    { id: 'OPEN', name: 'Open', value: 'OPEN' },
    { id: 'SUSPENDED', name: 'Suspended', value: 'SUSPENDED' },
    { id: 'PENDING', name: 'Pending', value: 'PENDING' },
    {
      id: 'TO_BE_ADJUDICATED',
      name: 'To be Adjudicated',
      value: 'TO_BE_ADJUDICATED',
    },
    { id: 'TO_BE_OCRED', name: 'To be Ocred', value: 'TO_BE_OCRED' },
    { id: 'OCR_PENDING', name: 'Ocr Pending', value: 'OCR_PENDING' },
    { id: 'OCRED', name: 'Ocred', value: 'OCRED' },
    { id: 'GROUPED', name: 'Grouped', value: 'GROUPED' },
    { id: 'DUPLICATE', name: 'Duplicate', value: 'DUPLICATE' },
  ];
  const caseTypeData = [
    { id: 'PRE_AUTH', displayText: 'Pre Authorization' },
    { id: 'SETTLEMENT', displayText: 'Settlement' },
  ];



  useEffect(() => {
    const isStatusAdjudicated =
      selectedData &&
      selectedData.claimStatus &&
      selectedData.claimStatus.some((status) => status.id === 'ADJUDICATED');
    setDisplayIfAdjudicated(isStatusAdjudicated);
  }, [selectedData]);

  useEffect(() => {
    const currentDate = Moment(new Date()).format('YYYY-MM-DD');
    const dateDifference = Moment(toDate).diff(Moment(fromDate), 'days');
    if (dateDifference <= 90 && dateDifference >= 0) {
      setError(false);
    } else {
      setError(true);
    }
  }, [fromDate, toDate]);

  const handleDateChange = (date, field) => {
    const formattedDate = Moment(date).format('YYYY-MM-DD');
    field === 'fromDate' && setFromDate(formattedDate);
    field === 'toDate' && setToDate(formattedDate);
  };

  const handleItemsSelect = (items) => {
    setSelectedData({ ...selectedData, ...items });
  };

  const handleCheckedValue = (value) => {
    setCheckedValue({
      ...checkedValue,
      ...{ [`${value}`]: !checkedValue[`${value}`] },
    });
  };

  const handleResetFilter = () => {
    setResetFilter(true);
    setFromDate(new Date());
    setToDate(new Date());
    setError(false);
    setSelectedData([]);
    setDisplayIfAdjudicated(false);
    cacheDispatch({ type: 'SET_SEARCH_QUERY', payload: null });
    setCheckedValue({
      ACCEPTED: false,
      REJECTED: false,
      QUERY: false,
      SUSPENDED: false,
    });
  };

  const filterSelectedData = (filterObject, objectName) => {
    let res = {};

    Object.entries(selectedData).map((data) => {
    
      const filterKey =
        data[0] === 'claimStatus'
          ? 'value'
          : data[0] === 'procedures'
          ? 'procedure_code'
          : data[0] === 'hospitalCode'
          ? 'hospital_code'
          : data[0] === 'batchId'
          ? 'id'
          : 'name';
      if (data[1].length > 0) {
        res = {
          ...res,
          ...{
            [`${
              data[0] === 'claimStatus'
                ? 'status'
                : data[0] === 'procedures'
                ? 'procedureCode'
                : data[0] === 'reportedMonth'
                ? 'reported_month'
                : data[0]
            }`]:
              data[0] === 'userName' || data[0] === 'caseType'
                ? data[1]
                : data[1].map((object) =>
                    data[0] === 'reportedMonth'
                      ? object[`${filterKey}`].toLowerCase()
                      : object[`${filterKey}`]
                  ),
          },
        };
      }
    });
    return res;
  };

  const filterAdjudicationResult = () => {
    let adjRes =
      Object.keys(checkedValue).length > 0 &&
      Object.entries(checkedValue)
        .filter((value) => value[1] === true)
        .map((result) => result[0]);

    return adjRes.length > 0 ? { adjudicationResult: adjRes } : {};
  };

  const handlesubmitdata = () => {
    const selectedFilteredData = filterSelectedData();
    const adjResult = filterAdjudicationResult();
    const dateData = {
      startDate: Moment(fromDate).format('YYYY-MM-DD'),
      endDate: Moment(toDate).format('YYYY-MM-DD'),
    };
    return { ...selectedFilteredData, ...adjResult, ...dateData,'status': ['ADJUDICATED'] };
  };

  const handleFilterSubmit = () => {
    cacheDispatch({ type: 'SET_ENABLE_SEARCH', payload: true });
    const data = handlesubmitdata();
    console.log(data);
    cacheDispatch({ type: 'SET_SEARCH_QUERY', payload: data });
    // props.getSearchData(data);
  };

  return (
    <Grid container direction='column' spacing={2} style={{ margin: 0 }}>
      <Grid
        item
        container
        direction='row'
        style={{ backgroundColor: '#f4f4f4' }}
      >
        <Grid item>
          {showFilter === false && (
            <IconButton size='small' onClick={() => setShowFilter(true)}>
              <AddIcon fontSize='small' />
            </IconButton>
          )}
          {showFilter === true && (
            <IconButton size='small' onClick={() => setShowFilter(false)}>
              <RemoveIcon fontSize='small' />
            </IconButton>
          )}
        </Grid>
        <Grid item style={{ marginTop: 1 }}>
          <Typography
            variant='button'
            display='inline'
            style={{ marginLeft: 20 }}
          >
            Filter
          </Typography>
        </Grid>
      </Grid>

      <Grid
        item
        container
        style={{
          transform: showFilter === true ? 'scaleY(1)' : 'scaleY(0)',

          transition: 'all 300ms ease-in-out',
          transformOrigin: 'top',
          //  visibility: showFilter === true ? 'none' : 'block',
          marginBottom: 0,
          paddingBottom: 0,
          height: `${showFilter === true ? 'auto' : 0}`,
          // ' transition-timing-function': 'linear, step-end',
        }}
      >
        {
          <Fragment>
            <Grid item container direction='row' spacing={3}>
              <Grid item container direction='row' spacing={3}>
                
                <Grid item>
                  <Typography variant='subtitle2'>From</Typography>
                  <FormDateFilter
                    disableFuture={true}
                    //variant='standard'
                    fieldId={'fromDate'}
                    selectedDate={fromDate}
                    onDateChange={handleDateChange}
                  />
                </Grid>
                <Grid item>
                  <Grid item>
                    <Typography variant='subtitle2' display='inline'>
                      To
                    </Typography>
                    <Typography variant='caption' display='inline'>
                      {` (*Max 90 days)`}
                    </Typography>
                  </Grid>
                  <FormDateFilter
                    disableFuture={true}
                    // variant='standard'
                    fieldId={'toDate'}
                    selectedDate={toDate}
                    onDateChange={handleDateChange}
                    minDate={fromDate}
                    maxDate={Moment(fromDate).add(90, 'days')}
                    maxDateMessage='Date should not exceed 90 days.'

                    // minDateMessage={`Date should not be before ${fromDate}`}
                  />
                </Grid>

                {auth &&
                  auth.state &&
                  auth.state.organization &&
                  auth.state.organization === 'vitraya' && (
                    <Grid
                      item
                      lg={5}
                      md={5}
                      sm={5}
                      xs={5}
                      style={{ minWidth: '570px' }}
                    >
                      <Typography
                        variant='subtitle2'
                        gutterBottom
                        style={{ paddingBottom: 5 }}
                      >
                        Status
                      </Typography>
                      <FormMultiSelect
                        id='claimStatus'
                        handleSelect={handleItemsSelect}
                        displayValue='name'
                        placeholder='Choose status'
                        selectionLimit={10}
                        module={'claims'}
                        optionsData={statusData}
                        size={'small'}
                        selectedData={setSelectedData}
                        returnValue={'ALL'}
                        resetFilter={resetFilter}
                        setResetFilter={setResetFilter}
                        // selectedValue={selectedData}
                      />
                    </Grid>
                  )}
              </Grid>

              {auth &&
                auth.state &&
                auth.state.organization &&
                auth.state.organization === 'vitraya' && (
                  <Grid item xs={10} lg={10} md={10} sm={10}>
                    <Grid item container direction='row' spacing={2}>
                      <Grid item xs={5}>
                        <Typography
                          variant='subtitle2'
                          style={{ paddingBottom: 8 }}
                        >
                          Hospital Code
                        </Typography>
                        <FormMultiSelect
                          id='hospitalCode'
                          module='hospitals'
                          placeholder='Choose HospitalCode'
                          displayValue={{
                            option1: 'hospital_code',
                            option2: 'name',
                          }}
                          handleSelect={handleItemsSelect}
                          size={'small'}
                          selectedData={setSelectedData}
                          disabled={false}
                          returnValue={'ALL'}
                          resetFilter={resetFilter}
                          setResetFilter={setResetFilter}
                        />
                      </Grid>
                      <Grid item xs={5}>
                        <Typography
                          variant='subtitle2'
                          style={{ paddingBottom: 8 }}
                        >
                          User Name
                        </Typography>
                        <FormMultiSelect
                          id='userName'
                          module='users'
                          placeholder='Choose userName'
                          handleSelect={handleItemsSelect}
                          size={'small'}
                          selectedData={setSelectedData}
                          disabled={false}
                          displayValue='STRINGARRAY'
                          returnValue={'ALL'}
                          resetFilter={resetFilter}
                          setResetFilter={setResetFilter}
                        />
                      </Grid>
                    </Grid>

                    <Grid item xs={11} lg={11} md={11} sm={11}>
                      <Grid item container direction='row' spacing={2}>
                        <Grid item xs={4}>
                          <Typography
                            variant='subtitle2'
                            gutterBottom
                            style={{ paddingBottom: 5 }}
                          >
                            Procedures
                          </Typography>
                          <FormMultiSelect
                            id='procedures'
                            handleSelect={handleItemsSelect}
                            displayValue={{
                              option1: 'procedure_code',
                              option2: 'name',
                            }}
                            placeholder='Choose Procedures'
                            selectionLimit={10}
                            module={'procedures'}
                            size={'small'}
                            selectedData={setSelectedData}
                            resetFilter={resetFilter}
                            setResetFilter={setResetFilter}
                            returnValue={'ALL'}
                          />
                        </Grid>
                        <Grid item xs={4}>
                          <Typography
                            variant='subtitle2'
                            gutterBottom
                            style={{ paddingBottom: 5 }}
                          >
                            Batches
                          </Typography>
                          <FormMultiSelect
                            id='batchId'
                            handleSelect={handleItemsSelect}
                            displayValue={{
                              option1: 'batchName',
                              option2: 'id',
                            }}
                            placeholder='Choose Batch Name'
                            selectionLimit={10}
                            module={'claim/batch'}
                            size={'small'}
                            selectedData={setSelectedData}
                            resetFilter={resetFilter}
                            setResetFilter={setResetFilter}
                            displayType={'CUSTOMDISPLAY'}
                            returnValue={'ALL'}
                          />
                        </Grid>
                        <Grid item xs={3}>
                          <Typography
                            variant='subtitle2'
                            gutterBottom
                            style={{ paddingBottom: 5 }}
                          >
                            Case Type
                          </Typography>
                          <FormMultiSelect
                            id='caseType'
                            handleSelect={handleItemsSelect}
                            displayValue={'displayText'}
                            placeholder='Choose Case Type'
                            selectionLimit={10}
                            module={'claims'}
                            size={'small'}
                            selectedData={setSelectedData}
                            resetFilter={resetFilter}
                            setResetFilter={setResetFilter}
                            optionsData={caseTypeData}
                          />
                        </Grid>
                      </Grid>
                    </Grid>
                  </Grid>
                )}
            </Grid>
            <Grid
              item
              container
              direction='row'
              justify={`${
                displayIfAdjudicated === true ? 'space-between' : 'flex-end'
              }`}
              style={{ marginTop: 10 }}
              spacing={2}
            >
              {displayIfAdjudicated === true && (
                <Grid item>
                  <Typography variant='subtitle2'>
                    Adjudication Result
                  </Typography>
                  {adjudicationResultData.map((data, index) => {
                    return (
                      <Fragment key={`checkbox_${index}`}>
                        <Checkbox
                          id={`${(data && data.name) || 'checkBox_' + index}`}
                          checked={checkedValue[`${data.value}`]}
                          color='primary'
                          onChange={() => handleCheckedValue(data.value)}
                          inputProps={{ 'aria-label': 'primary checkbox' }}
                        />
                        <Typography display='inline' variant='subtitle2'>
                          {data.name}
                        </Typography>
                      </Fragment>
                    );
                  })}
                </Grid>
              )}
              <Grid item>
                <Grid item container direction='row' spacing={2}>
                  <Grid item>
                    <FormButton
                      buttonText='Filter'
                      type='submit'
                      disabled={error === true}
                      handleButtonClick={handleFilterSubmit}
                    />
                  </Grid>
                  <Grid item>
                    <FormButton
                      buttonText=' Reset Filter'
                      type='submit'
                      color='default'
                      disabled={false}
                      handleButtonClick={handleResetFilter}
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Fragment>
        }
      </Grid>
    </Grid>
  );
}

export default FilterClaim;
