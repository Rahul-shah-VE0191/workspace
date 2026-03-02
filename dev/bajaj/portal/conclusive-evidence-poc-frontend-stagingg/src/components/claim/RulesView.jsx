import React, { useState, useEffect, Fragment, useRef } from 'react';
import { Typography, Grid, Box } from '@material-ui/core';
import { getClaimID, getFileName } from '../../utils/helper';
import ListItem from '@material-ui/core/ListItem';
import { LightTooltip } from '../atoms/CustomComponents/ToolTipLight';
import useApiFetch from '../../hooks/useApiFetch';
import {
  CacheDispatchContext,
  CacheStateContext,
} from '../../context/cache-context';
import { compact } from 'lodash';
import { green, red, grey } from '@material-ui/core/colors';
import Style from './style';

function RulesView(props) {
  const {
    editData,
    field,
    claim,
    buildAnnotationData,
    documentUrlType,
    isDocumentDeleted,
    setIsPdfOrImageView,
    setInference,
    claimResult,
    setDocumentUrl,
  } = props;
  const classes = Style();

  const [listSelected, setListSelected] = useState('default');
  const { selectedDocumentName = {} } = React.useContext(CacheStateContext);

  const handleExtractionForUI = (rules) => {
    const newList =
      rules && rules[0] && rules[0].id
        ? rules
        : rules &&
          rules.map((rule, index) =>
            rule && rule.statements
              ? {
                  id: 1,
                  level: 1,
                  parentId: '1',
                  booleanOperator: rule.booleanOperator,
                  statements: extractDataForUI(rule, {
                    id: 1,
                    level: 1,
                    parentId: '1',
                  }),
                }
              : { ...rule, ...{ id: 1, level: 1, parentId: '1' } }
          );
    return newList;
  };

  const extractDataForUI = (rule, idData) => {
    return (
      rule &&
      rule.statements.map((statement, index) => {
        if (statement && statement.id) return statement;
        const statementList = rule.statements.filter((item) => item && item.id);

        const statementId =
          rule && rule.statements && rule.statements.length > 0
            ? statementList && statementList.length > 0
              ? statementList[statementList.length - 1].id + 1
              : 1
            : 1;

        const level =
          statementList && statementList.length > 0
            ? statementList[statementList.length - 1].level
            : idData.level + 1;
        statement.id = statementId;
        statement.level = level;
        statement.parentId = `${idData.parentId}_${statementId}`;

        if (statement.statements) {
          extractDataForUI(statement, {
            id: statementId,
            level: level,
            parentId: `${idData.parentId}_${statementId}`,
          });
        }
        return statement;
      })
    );
  };
  const generateReadableSentence = (
    rulesConfiguration,
    defaultDocuments,
    marginR = 20
  ) => {
    return (
      <Grid
        item
        xs={12}
        style={{
          // border: `1px solid #e0e0e0`,
          //marginLeft: `${marginR - 5}px`,
          width: '90%',
          marginRight: 10,
        }}
        container
        //className={classes.lineStyle}
        spacing={1}
      >
        {props.displayBoolean &&
          rulesConfiguration &&
          rulesConfiguration.booleanOperator && (
            <Grid item xs={12}>
              <Typography variant='body2' gutterBottom>
                {rulesConfiguration &&
                rulesConfiguration.booleanOperator === 'AND'
                  ? 'All of the statements should be true'
                  : 'Any of the statements should be true'}
              </Typography>
            </Grid>
          )}
        {rulesConfiguration &&
        rulesConfiguration.statements &&
        rulesConfiguration.statements.length > 0
          ? rulesConfiguration.statements.map((statement, statementIndex) => {
              const lastStatement =
                rulesConfiguration.statements.length - 1 === statementIndex;

              if (
                statement &&
                statement.statements &&
                statement.statements.length > 0
              ) {
                return (
                  <Fragment>
                    <Grid
                      item
                      xs={12}
                      style={
                        {
                          //marginBottom: 15,
                          // marginLeft: `${marginR - 5}px`,
                        }
                      }
                      container
                      spacing={1}
                    >
                      <Grid
                        item
                        xs={12}
                        className={classes.lineStyle}
                        style={{
                          //marginLeft: `${-marginR - 6}px`,
                          top: 20,
                        }}
                      ></Grid>

                      {generateReadableSentence(
                        statement,
                        defaultDocuments,
                        marginR
                      )}

                      {props.displayBoolean && lastStatement === false && (
                        <Typography
                          variant='body2'
                          className={classes.booleanText}
                          style={{
                            marginTop: 5,
                            //marginLeft: `${marginR - 15}px`,
                          }}
                        >{`${rulesConfiguration.booleanOperator}`}</Typography>
                      )}
                    </Grid>
                  </Fragment>
                );
              } else {
                return (
                  <Grid item xs={12}>
                    <Grid
                      item
                      xs={12}
                      className={classes.lineStyle}
                      style={
                        {
                          //marginLeft: `${-marginR - 6}px`,
                        }
                      }
                    ></Grid>

                    {frameShortSentence(
                      statement,
                      defaultDocuments,
                      statementIndex,
                      lastStatement,
                      rulesConfiguration.booleanOperator
                    )}
                  </Grid>
                );
              }
            })
          : rulesConfiguration &&
            rulesConfiguration.operator && (
              <Grid item xs={12} style={{ marginLeft: `${marginR}px` }}>
                {frameShortSentence(
                  rulesConfiguration,
                  defaultDocuments,
                  '',
                  true,
                  rulesConfiguration.operator
                )}
              </Grid>
            )}
      </Grid>
    );
  };

  const capitalize = (word) => {
    const resultValue =
      word !== null && word !== undefined
        ? word && typeof word === 'string'
          ? word[0].toUpperCase() + word.slice(1, word.length)
          : typeof word === 'number'
          ? word
          : typeof word === 'object' && 'name' in word
          ? word['name'][0].toUpperCase() +
            word['name'].slice(1, word['name'].length)
          : word &&
            compact(word).map((w) => w[0].toUpperCase() + w.slice(1, w.length))
        : '';
    return resultValue;
  };

  const bold = (
    text,
    fontWeight = 400,
    list,
    sliceIndex = 3,
    color = '#3f50b5'
  ) => {
    return (
      <LightTooltip
        title={
          list
            ? list &&
              Array.isArray(list) &&
              list
                .slice(sliceIndex, list.length)
                .map((item) => (
                  <Typography variant='subtitle2'>
                    {capitalize(item)}{' '}
                  </Typography>
                ))
            : ''
        }
        placement='top'
      >
        <Box
          key={`${text.slice(0, 5)}`}
          display='inline'
          className={classes.linkText}
          style={{
            fontWeight: `${fontWeight}`,
            color: `${color}`,
          }}
        >
          {text}
        </Box>
      </LightTooltip>
    );
  };

  const highlightWords = (textList, fontWeight = '400') => {
    return typeof textList === 'string' || typeof textList === 'number' ? (
      <Box
        key={`${String(textList) ? String(textList).slice(0, 5) : 'textList'}`}
        display='inline'
        style={{
          backgroundColor: '#e0e0e0',
          borderRadius: 5,
          margin: 5,
          marginBottom: 10,
          fontWeight: `${fontWeight}`,
        }}
      >
        {textList === 'string' ? capitalize(textList) : String(textList)}
      </Box>
    ) : (
      textList &&
        textList.length > 0 &&
        textList.map((text, index) => {
          return (
            <Box
              key={`${text.slice(0, 5)}_${index}`}
              display='inline'
              style={{
                fontWeight: `${fontWeight}`,
                backgroundColor: '#e0e0e0',
                borderRadius: 5,
                marginRight: 5,
                marginBottom: 10,
                padding: 3,
              }}
              spacing={1}
            >
              {capitalize(text)}
            </Box>
          );
        })
    );
  };

  const handleItemClick = (item, name) => {
    setListSelected(name);
    if (documentUrlType === true || isDocumentDeleted === true) {
      setIsPdfOrImageView('image');
      setInference(item);
    } else {
      if ('documentUrl' in item && claim && claim.id) {
        const id = getClaimID(claim.id);
        const fileName = getFileName(item.documentUrl, id);
        if (
          !selectedDocumentName ||
          !selectedDocumentName.includes(String(fileName))
        ) {
          if (fileName) {
            claim &&
              claim.documents &&
              claim.documents.map((doc) => {
                if (
                  doc &&
                  'original_document_url' in doc &&
                  fileName &&
                  doc['original_document_url'].includes(fileName)
                ) {
                  setDocumentUrl(doc['original_document_url']);
                }
              });
          } else if (item && 'referenceToDocument' in item) {
            if (
              claim &&
              claim.documents &&
              claim.documents[item['referenceToDocument']] &&
              'original_document_url' in
                claim.documents[item['referenceToDocument']]
            ) {
              const docUrl =
                claim.documents[item['referenceToDocument']]
                  .original_document_url;
              setDocumentUrl(docUrl);
            }
          }
        }
      }
      setIsPdfOrImageView('pdf');
      buildAnnotationData(claim, item);
    }
  };
  const frameShortSentence = (statement) => {
    const conditionFoundList =
      statement &&
      statement.conditionFound &&
      Array.isArray(statement.conditionFound)
        ? statement.conditionFound
        : [statement.conditionFound];
    const foundValues = conditionFoundList.filter(
      (item) => item && item.found && item.found === true
    );

    const indexNumber =
      statement &&
      statement.parentId &&
      statement.parentId
        .split('_')
        .join('.')
        .slice(2, statement.parentId.length);

    if (
      statement &&
      statement.operator &&
      statement.operator === 'ANY_OF_N_VALUES_IS_PRESENT'
    ) {
      return (
        <Grid item xs={12}>
          <Typography
            variant='subtitle2'
            gutterBottom
            style={{
              color: `${
                statement &&
                statement.conditionResult &&
                statement.conditionResult === true
                  ? green[500]
                  : foundValues.length <= 0
                  ? grey[600]
                  : red[500]
              }`,
            }}
          >
            {foundValues && foundValues.length > 0 ? (
              <Fragment>
                {' '}
                {`${indexNumber}${indexNumber && ': '} Any ${
                  statement.numberOfValues
                } of ${
                  statement &&
                  statement.valuesToFind &&
                  statement.valuesToFind.length > 0
                    ? statement.valuesToFind.length
                    : 0
                }`}{' '}
                {bold(
                  `${capitalize(statement.entityName)}`,
                  600,
                  statement.valuesToFind,
                  0,
                  `${
                    statement &&
                    statement.conditionResult &&
                    statement.conditionResult === true
                      ? green[500]
                      : foundValues.length <= 0
                      ? grey[600]
                      : red[500]
                  }`
                )}{' '}
                {`should be present`}
              </Fragment>
            ) : (
              claimResult !== 'ACCEPTED' && (
                <Fragment>
                  {' '}
                  {`${
                    statement &&
                    statement.parentId &&
                    statement.parentId
                      .split('_')
                      .join('.')
                      .slice(2, statement.parentId.length)
                  }: Any ${statement.numberOfValues} of ${
                    statement &&
                    statement.valuesToFind &&
                    statement.valuesToFind.length > 0
                      ? statement.valuesToFind.length
                      : 0
                  }`}{' '}
                  {bold(
                    `${capitalize(statement.entityName)}`,
                    600,
                    statement.valuesToFind,
                    0,
                    `${
                      statement &&
                      statement.conditionResult &&
                      statement.conditionResult === true
                        ? green[500]
                        : foundValues.length <= 0
                        ? grey[600]
                        : red[500]
                    }`
                  )}{' '}
                  {`should be present`}
                </Fragment>
              )
            )}
          </Typography>
          {foundValues && foundValues.length > 0 ? (
            <Fragment>
              <Typography variant='caption' gutterBottom display='block'>
                {`* ${foundValues.length} ${capitalize(
                  statement.entityName
                )} found`}
              </Typography>
              {foundValues.map((item, index) => (
                <ListItem
                  className={classes.iconHover}
                  id={`${statement.parentId}_${item.name}_${index}`}
                  onClick={() => {
                    handleItemClick(
                      item,
                      `${statement.parentId}_${item.name}_${index}`
                    );
                  }}
                  selected={
                    `${statement.parentId}_${item.name}_${index}` ===
                    listSelected
                  }
                >
                  <Typography variant='body2' gutterBottom>
                    {item.name}
                  </Typography>
                </ListItem>
              ))}
            </Fragment>
          ) : (
            claimResult !== 'ACCEPTED' &&
            `No  ${capitalize(statement.entityName)} found.`
          )}
        </Grid>
      );
    } else if (
      statement &&
      statement.operator &&
      statement.operator === 'ALL_OF_THE_VALUES_ARE_PRESENT'
    ) {
      return (
        <Grid item xs={12}>
          <Typography
            variant='subtitle2'
            gutterBottom
            display='inline'
            style={{
              color: `${
                statement &&
                statement.conditionResult &&
                statement.conditionResult === true
                  ? green[500]
                  : foundValues.length <= 0
                  ? grey[600]
                  : red[500]
              }`,
            }}
          >
            {foundValues && foundValues.length > 0 ? (
              <Fragment>
                {`${indexNumber}${indexNumber && ': '}  ${foundValues.length}/${
                  statement &&
                  statement.valuesToFind &&
                  statement.valuesToFind.length
                }`}{' '}
                {bold(
                  `${capitalize(statement.entityName)}`,
                  600,
                  statement.valuesToFind,
                  0,
                  `${
                    statement &&
                    statement.conditionResult &&
                    statement.conditionResult === true
                      ? green[500]
                      : foundValues.length <= 0
                      ? grey[600]
                      : red[500]
                  }`
                )}{' '}
                {` is found`}
              </Fragment>
            ) : (
              claimResult !== 'ACCEPTED' &&
              `${indexNumber}${indexNumber && ': '}  0/${
                statement &&
                statement.valuesToFind &&
                statement.valuesToFind.length
              } ${capitalize(statement.entityName)} is found `
            )}
          </Typography>
          {foundValues.map((item, index) => (
            <ListItem
              className={classes.iconHover}
              id={`${statement.parentId}_${item.name}_${index}`}
              onClick={() => {
                handleItemClick(
                  item,
                  `${statement.parentId}_${item.name}_${index}`
                );
              }}
              selected={
                `${statement.parentId}_${item.name}_${index}` === listSelected
              }
            >
              <Typography variant='body2' gutterBottom>
                {capitalize(item.name)}
              </Typography>
            </ListItem>
          ))}
        </Grid>
      );
    } else if (
      statement &&
      statement.operator &&
      (statement.operator === 'VALUE_GREATER_THAN' ||
        statement.operator === 'VALUE_GREATER_THAN_EQUAL_TO')
    ) {
      return (
        <Grid item>
          <Typography
            variant='subtitle2'
            gutterBottom
            display='inline'
            style={{
              color: `${
                statement &&
                statement.conditionResult &&
                statement.conditionResult === true
                  ? green[500]
                  : foundValues.length > 0
                  ? grey[600]
                  : red[500]
              }`,
            }}
          >
            {(foundValues && foundValues.length > 0) ||
            (statement.conditionResult === true &&
              foundValues &&
              foundValues.length > 0)
              ? `${indexNumber}${indexNumber && ': '}  ${capitalize(
                  statement.valueToCompare
                )} ${
                  statement.operator === 'VALUE_GREATER_THAN' ? '>' : '>='
                } ${statement.value}`
              : claimResult !== 'ACCEPTED' &&
                statement.conditionResult === false &&
                foundValues &&
                foundValues.length > 0
              ? `${indexNumber}${indexNumber && ': '}  ${capitalize(
                  statement.valueToCompare
                )} ${
                  statement.operator === 'VALUE_GREATER_THAN' ? '>' : '>='
                } ${statement.value}`
              : claimResult !== 'ACCEPTED' &&
                `${indexNumber}${indexNumber && ': '}  ${capitalize(
                  statement.valueToCompare
                )} not present`}
          </Typography>
          {foundValues.map((item, index) => (
            <ListItem
              className={classes.iconHover}
              id={`${statement.parentId}_${item.name}_${index}`}
              onClick={() => {
                handleItemClick(
                  item,
                  `${statement.parentId}_${item.name}_${index}`
                );
              }}
              selected={
                `${statement.parentId}_${item.name}_${index}` === listSelected
              }
            >
              <Typography variant='body2' gutterBottom display='inline'>
                {capitalize(item.name)}
              </Typography>
              {item && item.valueFound && (
                <Typography variant='body2' gutterBottom display='inline'>
                  {` ${item && item.valueFound && ' : '} ${item.valueFound}`}
                </Typography>
              )}
              {item && item.unitFound && (
                <Typography variant='body2' gutterBottom display='inline'>
                  {`${item.unitFound}`}
                </Typography>
              )}
            </ListItem>
          ))}
        </Grid>
      );
    } else if (
      statement &&
      statement.operator &&
      (statement.operator === 'VALUE_LESS_THAN' ||
        statement.operator === 'VALUE_LESS_THAN_EQUAL_TO')
    ) {
      return (
        <Grid item>
          <Typography
            variant='subtitle2'
            gutterBottom
            display='inline'
            style={{
              color: `${
                statement &&
                statement.conditionResult &&
                statement.conditionResult === true
                  ? green[500]
                  : foundValues.length > 0
                  ? grey[600]
                  : red[500]
              }`,
            }}
          >
            {(foundValues && foundValues.length > 0) ||
            (statement.conditionResult === true &&
              foundValues &&
              foundValues.length > 0) ||
            (claimResult !== 'ACCEPTED' &&
              statement.conditionResult === false &&
              foundValues &&
              foundValues.length > 0)
              ? `${indexNumber}${indexNumber && ': '}  ${capitalize(
                  statement.valueToCompare
                )} ${statement.operator === 'VALUE_LESS_THAN' ? '<' : '<='} ${
                  statement.value
                }`
              : claimResult !== 'ACCEPTED' &&
                `${indexNumber}${indexNumber && ': '}  ${capitalize(
                  statement.valueToCompare
                )} not present`}
          </Typography>
          {foundValues.map((item, index) => (
            <ListItem
              className={classes.iconHover}
              id={`${statement.parentId}_${item.name}_${index}`}
              onClick={() => {
                handleItemClick(
                  item,
                  `${statement.parentId}_${item.name}_${index}`
                );
              }}
              selected={
                `${statement.parentId}_${item.name}_${index}` === listSelected
              }
            >
              <Typography variant='body2' gutterBottom display='inline'>
                {capitalize(item.name)}
              </Typography>
              {item && item.valueFound && (
                <Typography variant='body2' gutterBottom display='inline'>
                  {` ${item && item.valueFound && ' : '} ${item.valueFound}`}
                </Typography>
              )}
              {item && item.unitFound && (
                <Typography variant='body2' gutterBottom display='inline'>
                  {`${item.unitFound}`}
                </Typography>
              )}
            </ListItem>
          ))}
        </Grid>
      );
    } else if (
      statement &&
      statement.operator &&
      statement.operator === 'VALUE_EQUAL_TO'
    ) {
      return (
        <Grid item>
          <Typography
            variant='subtitle2'
            gutterBottom
            display='inline'
            style={{
              color: `${
                statement &&
                statement.conditionResult &&
                statement.conditionResult === true
                  ? green[500]
                  : foundValues.length > 0
                  ? grey[600]
                  : red[500]
              }`,
            }}
          >
            {(foundValues && foundValues.length > 0) ||
            (statement.conditionResult === true &&
              foundValues &&
              foundValues.length > 0) ||
            (claimResult !== 'ACCEPTED' &&
              statement.conditionResult === false &&
              foundValues &&
              foundValues.length > 0)
              ? `${indexNumber}${indexNumber && ': '}  ${capitalize(
                  statement.valueToCompare
                )} === ${statement.value}`
              : claimResult !== 'ACCEPTED' &&
                `${indexNumber}${indexNumber && ': '}  ${capitalize(
                  statement.valueToCompare
                )} not present`}
          </Typography>
          {foundValues.map((item, index) => (
            <ListItem
              className={classes.iconHover}
              id={`${statement.parentId}_${item.name}_${index}`}
              onClick={() => {
                handleItemClick(
                  item,
                  `${statement.parentId}_${item.name}_${index}`
                );
              }}
              selected={
                `${statement.parentId}_${item.name}_${index}` === listSelected
              }
            >
              <Typography variant='body2' gutterBottom display='inline'>
                {capitalize(item.name)}
              </Typography>
              {item && item.valueFound && (
                <Typography variant='body2' gutterBottom display='inline'>
                  {` ${item && item.valueFound && ' : '} ${item.valueFound}`}
                </Typography>
              )}
              {item && item.unitFound && (
                <Typography variant='body2' gutterBottom display='inline'>
                  {`${item.unitFound}`}
                </Typography>
              )}
            </ListItem>
          ))}
        </Grid>
      );
    } else if (
      statement &&
      statement.operator &&
      statement.operator === 'VALUE_IN_RANGE'
    ) {
      return (
        <Grid item>
          <Typography
            variant='subtitle2'
            gutterBottom
            display='inline'
            style={{
              color: `${
                statement &&
                statement.conditionResult &&
                statement.conditionResult === true
                  ? green[500]
                  : foundValues.length > 0
                  ? grey[600]
                  : red[500]
              }`,
            }}
          >
            {(foundValues && foundValues.length > 0) ||
            (statement.conditionResult === true &&
              foundValues &&
              foundValues.length > 0) ||
            (claimResult !== 'ACCEPTED' &&
              statement.conditionResult === false &&
              foundValues &&
              foundValues.length > 0)
              ? `${indexNumber}${indexNumber && ': '}  ${capitalize(
                  statement.valueToCompare
                )} in between ${
                  statement && statement.range && statement.range[0] !== null
                    ? statement.range[0]
                    : 'any'
                } - ${
                  statement && statement.range && statement.range[1] !== null
                    ? statement.range[1]
                    : 'any'
                }`
              : claimResult !== 'ACCEPTED' &&
                `${indexNumber}${indexNumber && ': '}  ${capitalize(
                  statement.valueToCompare
                )} not present`}
          </Typography>
          {foundValues.map((item, index) => (
            <ListItem
              className={classes.iconHover}
              id={`${statement.parentId}_${item.name}_${index}`}
              onClick={() => {
                handleItemClick(
                  item,
                  `${statement.parentId}_${item.name}_${index}`
                );
              }}
              selected={
                `${statement.parentId}_${item.name}_${index}` === listSelected
              }
            >
              <Typography variant='body2' gutterBottom display='inline'>
                {capitalize(item.name)}
              </Typography>
              {item && item.valueFound && (
                <Typography variant='body2' gutterBottom display='inline'>
                  {` ${item && item.valueFound && ' : '} ${item.valueFound}`}
                </Typography>
              )}
              {item && item.unitFound && (
                <Typography variant='body2' gutterBottom display='inline'>
                  {`${item.unitFound}`}
                </Typography>
              )}
            </ListItem>
          ))}
        </Grid>
      );
    } else if (
      statement &&
      statement.operator &&
      statement.operator === 'VALUE_IN'
    ) {
      return (
        <Grid item>
          <Typography
            variant='subtitle2'
            gutterBottom
            display='inline'
            style={{
              color: `${
                statement &&
                statement.conditionResult &&
                statement.conditionResult === true
                  ? green[500]
                  : foundValues.length > 0
                  ? grey[600]
                  : red[500]
              }`,
            }}
          >
            {(foundValues && foundValues.length > 0) ||
            (statement.conditionResult === true &&
              foundValues &&
              foundValues.length > 0)
              ? `${indexNumber}${indexNumber && ': '}  ${capitalize(
                  foundValues.map((item) => item.name)
                )} values found from ${capitalize(statement.valueToCompare)}`
              : claimResult !== 'ACCEPTED' &&
                `${indexNumber}${indexNumber && ': '}  ${capitalize(
                  statement.valueToCompare
                )} not found`}
          </Typography>
          {foundValues.map((item, index) => (
            <ListItem
              className={classes.iconHover}
              id={`${statement.parentId}_${item.name}_${index}`}
              onClick={() => {
                handleItemClick(
                  item,
                  `${statement.parentId}_${item.name}_${index}`
                );
              }}
              selected={
                `${statement.parentId}_${item.name}_${index}` === listSelected
              }
            >
              <Typography variant='body2' gutterBottom>
                {capitalize(item.name)}
              </Typography>
            </ListItem>
          ))}
        </Grid>
      );
    }
  };
  const frameSentence = (
    statement,
    defaultDocuments,
    statementIndex,
    lastStatement,
    operator
  ) => {
    const overrideDocuments =
      statement &&
      statement.documentInclusionList &&
      statement.documentInclusionList.length > 0
        ? statement.documentInclusionList
        : [];

    const documentNames =
      overrideDocuments && overrideDocuments.length > 0
        ? overrideDocuments
        : defaultDocuments && defaultDocuments.length > 0
        ? defaultDocuments
        : 'any documents.';

    if (
      statement &&
      statement.operator &&
      statement.operator === 'ANY_OF_N_VALUES_IS_PRESENT'
    ) {
      const newList =
        statement && statement.valuesToFind && statement.valuesToFind.length > 0
          ? statement.valuesToFind.length > 3
            ? statement.valuesToFind.slice(0, 3)
            : statement.valuesToFind
          : [];
      return (
        <Grid item xs={11} container>
          <Grid
            item
            xs={12}
            style={{
              border: '1px solid #e0e0e0',
              padding: 10,
              marginBottom: 10,
            }}
          >
            <Typography
              variant='body2'
              gutterBottom
              display='inline'
              style={{ lineHeight: 2 }}
            >
              {`Any of ${statement.numberOfValues} `}
              {statement && statement.entityName ? statement.entityName : ''}
              {`:  `}

              {newList.length > 0 && highlightWords(newList)}
              {statement &&
                statement.valuesToFind &&
                statement.valuesToFind.length > 3 &&
                bold(
                  ` +${statement.valuesToFind.length - 3} values`,
                  600,
                  statement.valuesToFind
                )}
              {` should be present in `}
              {documentNames !== 'any documents.' && `the documents:`}
              {documentNames &&
              documentNames.length > 0 &&
              documentNames !== 'any documents.' &&
              documentNames.length > 3
                ? highlightWords(documentNames.slice(0, 2))
                : highlightWords(documentNames)}
              {documentNames !== 'any documents.' &&
                documentNames.length > 3 &&
                bold(
                  ` +${documentNames.length - 3} ${
                    documentNames.length - 3 === 1 ? 'value' : 'values'
                  }`,
                  600,
                  documentNames
                )}
            </Typography>
          </Grid>
          <Grid item>
            <Typography variant='body2' className={classes.booleanText}>
              {lastStatement === false && operator}
            </Typography>
          </Grid>
        </Grid>
      );
    } else if (
      statement &&
      statement.operator &&
      statement.operator === 'ALL_OF_THE_VALUES_ARE_PRESENT'
    ) {
      const newList =
        statement && statement.valuesToFind && statement.valuesToFind.length > 0
          ? statement.valuesToFind.length > 3
            ? statement.valuesToFind.slice(0, 3)
            : statement.valuesToFind
          : [];
      return (
        <Grid item xs={11} container>
          <Grid
            item
            xs={12}
            style={{
              border: '1px solid #e0e0e0',
              padding: 10,
              marginBottom: 10,
            }}
          >
            <Typography variant='body2' gutterBottom style={{ lineHeight: 2 }}>
              {`All of  `}
              {statement && statement.entityName ? statement.entityName : ''}
              {`: `} {newList.length > 0 && highlightWords(newList)}
              {statement &&
                statement.valuesToFind &&
                statement.valuesToFind.length > 3 &&
                bold(
                  ` +${statement.valuesToFind.length - 3} values`,
                  600,
                  statement.valuesToFind
                )}
              {` should be present in `}
              {documentNames !== 'any documents.' && `the documents: `}
              {documentNames &&
              documentNames.length > 0 &&
              documentNames !== 'any documents.' &&
              documentNames.length > 3
                ? highlightWords(documentNames.slice(0, 2))
                : highlightWords(documentNames)}
              {documentNames !== 'any documents.' &&
                documentNames.length > 3 &&
                bold(
                  ` +${documentNames.length - 3} ${
                    documentNames.length - 3 === 1 ? 'value' : 'values'
                  }`,
                  600,
                  documentNames
                )}
            </Typography>
          </Grid>
          <Grid item>
            <Typography variant='body2' className={classes.booleanText}>
              {lastStatement === false && operator}
            </Typography>
          </Grid>
        </Grid>
      );
    } else if (
      statement &&
      statement.operator &&
      (statement.operator === 'VALUE_GREATER_THAN' ||
        statement.operator === 'VALUE_GREATER_THAN_EQUAL_TO')
    ) {
      return (
        <Grid item xs={11} container>
          <Grid
            item
            xs={12}
            style={{
              border: '1px solid #e0e0e0',
              padding: 10,
              marginBottom: 10,
            }}
          >
            <Typography variant='body2' gutterBottom>
              {highlightWords(statement.valueToCompare)}
              {statement.operator === 'VALUE_GREATER_THAN'
                ? ` should be greater than `
                : ` should be greater than or equal to `}
              {highlightWords(statement.value)}
            </Typography>
          </Grid>
          <Grid item>
            <Typography variant='body2' className={classes.booleanText}>
              {lastStatement === false && operator}
            </Typography>
          </Grid>
        </Grid>
      );
    } else if (
      statement &&
      statement.operator &&
      statement.operator === 'VALUE_EQUAL_TO'
    ) {
      return (
        <Grid item xs={11}>
          <Grid
            item
            xs={12}
            style={{
              border: '1px solid #e0e0e0',
              padding: 10,
              marginBottom: 10,
            }}
          >
            <Typography variant='body2' gutterBottom>
              {highlightWords(statement.valueToCompare)}
              {` should be equal to`}
              {highlightWords(statement.value)}
            </Typography>
          </Grid>
          <Grid item>
            <Typography variant='body2' className={classes.booleanText}>
              {lastStatement === false && operator}
            </Typography>
          </Grid>
        </Grid>
      );
    } else if (
      statement &&
      statement.operator &&
      statement.operator === 'VALUE_IN_RANGE'
    ) {
      return (
        <Grid item xs={11} container>
          <Grid
            item
            xs={12}
            style={{
              border: '1px solid #e0e0e0',
              padding: 10,
              marginBottom: 10,
            }}
          >
            <Typography variant='body2' gutterBottom>
              {highlightWords(statement.valueToCompare)}
              {statement &&
              statement.range &&
              statement.range[0] &&
              statement.range[1] &&
              statement.range[0] !== null &&
              statement.range[1] !== null ? (
                <Fragment>
                  {` should be between `}
                  {highlightWords(statement.range[0])} {` and `}{' '}
                  {highlightWords(statement.range[1])}
                  {`.`}
                </Fragment>
              ) : statement &&
                statement.range &&
                statement.range[0] &&
                statement.range[0] === null &&
                statement.range[1] !== null ? (
                <Fragment>
                  {` should be less than or equal to`}
                  {highlightWords(statement.range[1])}
                  {`. Lower Limit not Specified.`}
                </Fragment>
              ) : statement &&
                statement.range &&
                statement.range[0] &&
                statement.range[0] !== null &&
                statement.range[1] === null ? (
                <Fragment>
                  {` should be greater than or equal to `}{' '}
                  {highlightWords(statement.range[0])}
                  {`. Upper Limit not Specified.`}
                </Fragment>
              ) : (
                ` : Value Range is not specified.`
              )}
            </Typography>
          </Grid>
          <Grid item>
            <Typography variant='body2' className={classes.booleanText}>
              {lastStatement === false && operator}
            </Typography>
          </Grid>
        </Grid>
      );
    } else if (
      statement &&
      statement.operator &&
      (statement.operator === 'VALUE_LESS_THAN' ||
        statement.operator === 'VALUE_LESS_THAN_EQUAL_TO')
    ) {
      return (
        <Grid item xs={11} container>
          <Grid
            item
            xs={12}
            style={{
              border: '1px solid #e0e0e0',
              padding: 10,
              marginBottom: 10,
            }}
          >
            <Typography variant='body2' gutterBottom>
              {highlightWords(statement.valueToCompare)}
              {statement.operator === 'VALUE_LESS_THAN'
                ? ` should be less than `
                : ` should be less than or equal to `}
              {highlightWords(statement.value)}
            </Typography>
          </Grid>
          <Grid item>
            <Typography variant='body2' className={classes.booleanText}>
              {lastStatement === false && operator}
            </Typography>
          </Grid>
        </Grid>
      );
    } else if (
      statement &&
      statement.operator &&
      statement.operator === 'VALUE_IN'
    ) {
      return (
        <Grid item xs={11} container>
          <Grid
            item
            xs={12}
            style={{
              border: '1px solid #e0e0e0',
              padding: 10,
              marginBottom: 10,
            }}
          >
            <Typography variant='body2' gutterBottom>
              {highlightWords(statement.valueToCompare)}
              {` should present in `}
              {highlightWords(statement.value)}
            </Typography>
          </Grid>
          <Grid item>
            <Typography variant='body2' className={classes.booleanText}>
              {lastStatement === false && operator}
            </Typography>
          </Grid>
        </Grid>
      );
    }
  };

  //console.log('field', field, 'editData----------------->', editData);

  return (
    <Grid
      container
      direction='column'
      spacing={3}
      style={{ paddingBottom: 10 }}
      //marginLeft: 5
    >
      <Grid item xs={12}>
        {editData &&
          editData.map((fieldName) => {
            const defaultDocuments =
              fieldName && fieldName.document && fieldName.document.length > 0
                ? fieldName.document.map((doc) => doc.name)
                : [];
            const extractedData =
              fieldName && fieldName[`${field}`]
                ? handleExtractionForUI([fieldName[`${field}`]])
                : [];

            const finalData =
              extractedData && extractedData.length > 0 ? extractedData[0] : {};
            return (
              <Fragment>
                <Grid item xs={12}>
                  {generateReadableSentence(finalData, defaultDocuments)}
                </Grid>
              </Fragment>
            );
          })}
      </Grid>
    </Grid>
  );
}

export default RulesView;
