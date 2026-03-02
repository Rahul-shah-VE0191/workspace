import React, { Fragment, useState, useEffect } from 'react';
import {
  Typography,
  Grid,
  Table,
  TableHead,
  TableBody,
  TableCell,
  TableRow,
  Chip,
  TextField,
  Divider,
  InputAdornment,
} from '@material-ui/core';
import Style from '../style';
import OverrideListView from '../../atoms/CustomComponents/OverrideListView';
import PatternOverrideListView from '../../atoms/CustomComponents/PatternOverrideListView';
import PatternOverrideComponent from '../../atoms/CustomComponents/PatternOverrideComponent';
import OverrideComponent from '../../atoms/CustomComponents/OverrideComponent';
import SearchIcon from '@material-ui/icons/Search';
import { extractPatternOverrideForView } from '../../../utils/helper';
import TableComponent from '../../atoms/CustomComponents/TableComponent';

function ViewClinicalAttribute(props) {
  const { viewData } = props;
  const [accordionList, setAccordionList] = useState([]);
  const [openOverride, setOpenOverride] = useState(false);
  const [overrideEditData, setOverrideEditData] = useState({});
  const [overrideSavedData, setOverrideSavedData] = useState([]);
  const [overrideType, setOverrideType] = useState('EDIT');
  const [searchText, setSearchText] = useState('');
  const [patternOverrideList, setPatternOverrideList] = useState([]);
  const [overridePath, setOverridePath] = React.useState('');

  const classes = Style();
  const displayList = [
    { id: 1, displayName: 'Name', fieldName: 'name' },
    { id: 2, displayName: 'Alias', fieldName: 'alias' },
    { id: 3, displayName: 'Value Type', fieldName: 'value_type' },
    {
      id: 4,
      displayName: 'Possible Values',
      fieldName: 'text_possible_values',
    },
    { id: 5, displayName: 'Clinical Unit', fieldName: 'fk_clinical_unit' },

    { id: 6, displayName: 'Tabular', fieldName: 'tabular' },
    {
      id: 7,
      displayName: 'Distribued Attriute Value',
      fieldName: 'distributed_attribute_value',
    },
  ];

  useEffect(() => {
    if (viewData && Object.keys(viewData).length <= 0) return;

    const listItems =
      viewData &&
      viewData.overrides &&
      viewData.overrides.map((item, index) => {
        return { id: index, overrides: { ...item } };
      });
    const patternItems =
      viewData && viewData.patternOverridesForValues
        ? viewData.patternOverridesForValues
        : [];
    setAccordionList(listItems || []);
    setOverrideSavedData(listItems || []);
    setPatternOverrideList(extractPatternOverrideForView(patternItems));
  }, [viewData]);

  const handleOnSearchTextChange = (event) => {
    const { value } = event.target;
    const fields = ['hospitals', 'procedures', 'override_value'];
    setSearchText(value);
    let final = [];
    const list = viewData.overrides.map((listItem, index) => {
      fields.filter((field) => {
        if (
          listItem[field].some((item) =>
            item.toLowerCase().includes(value.toLowerCase())
          )
        ) {
          final = final.some((item) => item.id === index)
            ? final
            : [...final, { id: index, overrides: listItem }];
        }
      });
    });
    setAccordionList(final);
  };

  return (
    <Fragment>
      <Table
        style={{
          width: '98%',
          border: '1px solid #e0e0e0',
        }}
      >
        <TableBody>
          {displayList &&
            displayList.map((clinicalItem, index) => {
              return clinicalItem.fieldName === 'value_type' ||
                clinicalItem.fieldName === 'text_possible_values' ? (
                <Fragment key={`display_${index}`}>
                  <DisplayForValueType
                    viewData={viewData}
                    clinicalItem={clinicalItem}
                  />
                </Fragment>
              ) : (
                <TableRow key={`clinicalItem_${index}`}>
                  <TableCell
                    component='th'
                    scope='row'
                    style={{
                      width: '25%',
                      padding: 8,
                    }}
                    padding={'none'}
                  >
                    <Typography
                      variant='body2'
                      style={{
                        padding: 10,
                        fontSize: 14,
                        fontWeight: 500,
                        opacity: '0.5',
                      }}
                    >
                      {clinicalItem.displayName}
                    </Typography>
                  </TableCell>
                  <TableCell
                    style={{
                      padding: 8,
                    }}
                    padding={'none'}
                  >
                    {clinicalItem &&
                    clinicalItem.fieldName &&
                    clinicalItem.fieldName === 'fk_clinical_unit' ? (
                      viewData &&
                      viewData[clinicalItem.fieldName] &&
                      viewData[clinicalItem.fieldName].map(
                        (unit, unitIndex) => {
                          return (
                            <Chip
                              key={`unit${unitIndex}`}
                              label={`${unit.name}`}
                              variant='outlined'
                              // color='primary'

                              className={classes.chipDisplay}
                            ></Chip>
                          );
                        }
                      )
                    ) : clinicalItem &&
                      clinicalItem.fieldName &&
                      clinicalItem.fieldName === 'overrides' ? (
                      <Fragment>
                        {/*viewData &&
                        viewData.overrides &&
                        viewData.overrides.length > 0 && (
                          <Grid
                            item
                            container
                            direction='row'
                            justify='flex-end'
                            spacing={1}
                          >
                            <Grid item xs={8} style={{ marginBottom: 20 }}>
                              <TextField
                                placeholder='Search by hospital code | procedure code | doc name'
                                id='search'
                                value={searchText}
                                onChange={handleOnSearchTextChange}
                                fullWidth
                                InputProps={{
                                  startAdornment: (
                                    <InputAdornment position='start'>
                                      <SearchIcon />
                                    </InputAdornment>
                                  ),
                                }}
                              />
                            </Grid>
                          </Grid>
                              )*/}
                        {viewData &&
                        viewData.overrides &&
                        viewData.overrides.length > 0 ? (
                          <Fragment>
                            {/* <Grid item xs={12} container direction='column'>
                          <Grid item xs={12} style={{ marginLeft: 5 }}>
                            <Divider classes={{ root: classes.divider }} />
                          </Grid>
                          <Grid
                            item
                            xs={12}
                            container
                            direction='row'
                            spacing={1}
                            className={classes.accordionHeaderStyle}
                          >
                            <Grid item xs={2}></Grid>
                            <Grid item xs={3}>
                              <Typography
                                variant='body2'
                                style={{ fontWeight: 500 }}
                              >
                                Hospitals
                              </Typography>
                            </Grid>

                            <Grid item xs={3} style={{ paddingLeft: 20 }}>
                              <Typography
                                variant='body2'
                                style={{ fontWeight: 500 }}
                              >
                                Procedures
                              </Typography>
                            </Grid>

                            <Grid item xs={2}>
                              <Typography
                                variant='body2'
                                style={{ fontWeight: 500 }}
                              >
                                Overrides
                              </Typography>
                            </Grid>
                           <Grid item xs={3}>
                              <Typography
                                variant='body2'
                                style={{ fontWeight: 500 }}
                              >
                                Excluded Documents
                              </Typography>
                      </Grid>
                          </Grid>
                          <Grid item xs={12} style={{ marginLeft: 5 }}>
                            <Divider classes={{ root: classes.divider }} />
                          </Grid>
                         <Grid item xs={12}>
                            <Fragment>
                              <OverrideListView
                                viewData={viewData}
                                type={'VIEW'}
                                accordionOverrideList={accordionList || []}
                                setAccordionOverrideList={setAccordionList}
                                setOpenOverride={setOpenOverride}
                                setOverrideEditData={setOverrideEditData}
                                setOverrideType={setOverrideType}
                                windowType={'documentPrecedence'}
                                setOverridePath={setOverridePath}
                              />
                            </Fragment>
                    </Grid>
                        </Grid>*/}
                          </Fragment>
                        ) : (
                          <Grid item xs={12}>
                            <Typography variant='body2'>None</Typography>
                          </Grid>
                        )}
                      </Fragment>
                    ) : clinicalItem &&
                      clinicalItem.fieldName &&
                      clinicalItem.fieldName === 'patternOverridesForValues' ? (
                      <Fragment>
                        {/*<Grid
                        item
                        container
                        direction='row'
                        justify='flex-end'
                        spacing={1}
                      >
                        <PatternOverrideListView
                          patternOverrideList={patternOverrideList}
                          type='VIEW'
                          viewData={viewData}
                          setPatternOverrideList={setPatternOverrideList}
                          setOpenOverride={setOpenOverride}
                          setOverrideEditData={setOverrideEditData}
                          setOverrideType={setOverrideType}
                          setOverridePath={setOverridePath}
                          windowType={'patternOverride'}
                        />
                      </Grid>*/}
                      </Fragment>
                    ) : clinicalItem.fieldName === 'alias' ? (
                      viewData &&
                      viewData[clinicalItem.fieldName] &&
                      viewData[clinicalItem.fieldName].map(
                        (alias, aliasIndex) => (
                          <Chip
                            key={`aliases${aliasIndex}`}
                            label={`${alias}`}
                            variant='outlined'
                            className={classes.chipDisplay}
                          ></Chip>
                        )
                      )
                    ) : (
                      <Typography variant='body2'>
                        {`${viewData[clinicalItem.fieldName]}`}
                      </Typography>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          <TableRow key={`clinicalItem_override`}>
            <TableCell
              style={{
                borderBottom:
                  accordionList && accordionList.length > 0
                    ? 0
                    : '1px solid #e0e0e0',
              }}
              colSpan={accordionList && accordionList.length > 0 ? 2 : 1}
              padding={'none'}
            >
              <Typography
                variant='body2'
                style={{
                  padding: 10,
                  fontSize: 14,
                  fontWeight: 500,
                  opacity: '0.5',
                }}
              >
                Document Precedence Overrides
              </Typography>
            </TableCell>
            {accordionList && accordionList.length <= 0 && (
              <TableCell>
                <Grid item xs={12}>
                  <Typography variant='body2'>None</Typography>
                </Grid>
              </TableCell>
            )}
          </TableRow>
          {openOverride === true && overridePath === 'documentPrecedence' && (
            <OverrideComponent
              openOverride={openOverride}
              setOpenOverride={setOpenOverride}
              setAccordionOverrideList={setAccordionList}
              accordionOverrideList={accordionList}
              overrideSavedData={overrideSavedData}
              overrideEditData={overrideEditData}
              type={overrideType}
              viewData={viewData}
              type={'VIEW'}
            />
          )}
          {accordionList && accordionList.length > 0 && (
            <TableRow key={`clinicalItem_tableOverride`}>
              <TableCell colSpan={3}>
                <TableComponent
                  viewData={viewData}
                  type={'VIEW'}
                  tableData={accordionList || []}
                  columnName={'documentOverride'}
                  setAccordionOverrideList={setAccordionList}
                  setOpenOverride={setOpenOverride}
                  setOverrideEditData={setOverrideEditData}
                  setOverrideType={setOverrideType}
                  windowType={'documentPrecedence'}
                  setOverridePath={setOverridePath}
                  headerText={' Override Item'}
                />
              </TableCell>
            </TableRow>
          )}
          <TableRow key={`clinicalItem_pattern`}>
            <TableCell
              style={{ borderBottom: 0 }}
              colSpan={
                patternOverrideList && patternOverrideList.length > 0 ? 3 : 1
              }
              padding={'none'}
            >
              <Typography
                variant='body2'
                style={{
                  padding: 10,
                  fontSize: 14,
                  fontWeight: 500,
                  opacity: '0.5',
                }}
              >
                Pattern Overrides
              </Typography>
            </TableCell>
            {patternOverrideList && patternOverrideList.length <= 0 && (
              <TableCell>
                <Grid item xs={12}>
                  <Typography variant='body2'>None</Typography>
                </Grid>
              </TableCell>
            )}
          </TableRow>
          {openOverride === true && overridePath === 'patternOverride' && (
            <PatternOverrideComponent
              openOverride={openOverride}
              setOpenOverride={setOpenOverride}
              setPatternOverrideList={setPatternOverrideList}
              patternOverrideList={patternOverrideList}
              overrideSavedData={overrideSavedData}
              overrideEditData={overrideEditData}
              type={overrideType}
              viewData={viewData}
              type={'VIEW'}
              setOverrideType={setOverrideType}
              setOverridePath={setOverridePath}
            />
          )}
          {patternOverrideList && patternOverrideList.length > 0 && (
            <TableRow key={`clinicalItem_patternTable`}>
              <TableCell colSpan={3}>
                <TableComponent
                  viewData={viewData}
                  type={'VIEW'}
                  tableData={patternOverrideList || []}
                  columnName={'patternOverride'}
                  setAccordionOverrideList={setPatternOverrideList}
                  setOpenOverride={setOpenOverride}
                  setOverrideEditData={setOverrideEditData}
                  setOverrideType={setOverrideType}
                  windowType={'patternOverride'}
                  setOverridePath={setOverridePath}
                  headerText={'Pattern Override Item'}
                />
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Fragment>
  );
}
export default ViewClinicalAttribute;

function DisplayForValueType(props) {
  const { clinicalItem, viewData } = props;
  const classes = Style();
  const textValue = clinicalItem.fieldName === 'text_possible_values';
  //console.log('viewdat', viewData['value_type']);
  const textType =
    viewData['value_type'] === 'Text' &&
    clinicalItem.fieldName !== 'value_type';
  const displayTable =
    (textType === true &&
      viewData &&
      viewData['text_possible_values'] &&
      viewData['text_possible_values'] !== null &&
      viewData['text_possible_values'].length > 0) ||
    textType === false;
  const displayRow =
    textType === false && textValue === false
      ? true
      : textType === true && textValue === true
      ? true
      : false;

  return (
    displayRow === true && (
      <TableRow key={`clinicalItem_${clinicalItem.id}`}>
        <TableCell
          component='th'
          scope='row'
          style={{
            width: '25%',
            padding: 8,
          }}
          // colSpan={1}
          padding={'none'}
        >
          <Typography
            variant='body2'
            style={{
              padding: 10,
              fontSize: 14,
              fontWeight: 500,
              opacity: '0.5',
            }}
          >
            {clinicalItem.displayName}
          </Typography>
        </TableCell>
        <TableCell
          style={{
            padding: 8,
          }}
          padding={'none'}
        >
          {textValue === true && displayTable === true ? (
            <Fragment>
              <Table
                style={{
                  width: '90%',
                  border: '1px solid #e0e0e0',
                  padding: 'none',
                }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell padding='none' style={{ padding: 5 }}>
                      Text Value
                    </TableCell>
                    <TableCell
                      align='left'
                      style={{ padding: 5 }}
                      padding='none'
                    >
                      Aliases
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {viewData &&
                  viewData['text_possible_values'] &&
                  viewData['text_possible_values'] !== null &&
                  viewData['text_possible_values'].length > 0 ? (
                    viewData['text_possible_values'].map(
                      (textData, textIndex) => {
                        return (
                          <TableRow key={`textValue${textIndex}`}>
                            <TableCell
                              component='th'
                              scope='row'
                              padding='none'
                              style={{ padding: 8 }}
                            >
                              {textData.text_value}
                            </TableCell>
                            <TableCell
                              align='left'
                              padding='none'
                              style={{ padding: 8 }}
                            >
                              {textData &&
                              textData.text_value_alias &&
                              textData.text_value_alias.length > 0 ? (
                                textData.text_value_alias.map(
                                  (txtVal, index) => (
                                    <Chip
                                      label={`${txtVal}`}
                                      variant='outlined'
                                      className={classes.chipDisplay}
                                      key={`chip${index}`}
                                    ></Chip>
                                  )
                                )
                              ) : (
                                <Typography variant='body2'>
                                  {'none'}
                                </Typography>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      }
                    )
                  ) : (
                    <Typography variant='body2'>{'none'}</Typography>
                  )}
                </TableBody>
              </Table>
            </Fragment>
          ) : (
            <Fragment>
              <Typography variant='body2' display='inline'>
                {`${
                  viewData[clinicalItem.fieldName] === 'NumberRange'
                    ? 'Number Range'
                    : viewData[clinicalItem.fieldName]
                }`}
              </Typography>
              {viewData[clinicalItem.fieldName] === 'Number' ||
                (viewData[clinicalItem.fieldName] === 'NumberRange' && (
                  <Typography variant='body2' display='inline'>
                    {viewData && viewData.number_range
                      ? `  (min: ${viewData.number_range.lower_limit} max:${viewData.number_range.upper_limit})`
                      : ''}
                  </Typography>
                ))}
            </Fragment>
          )}
        </TableCell>
      </TableRow>
    )
  );
}
