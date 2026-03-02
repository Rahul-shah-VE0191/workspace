import React, { useState, useEffect, Fragment, useRef } from 'react';
import {
  Link,
  Paper,
  Typography,
  Grid,
  Divider,
  Chip,
  Box,
} from '@material-ui/core';
import { LightTooltip } from '../../atoms/CustomComponents/ToolTipLight';
import useApiFetch from '../../../hooks/useApiFetch';
import { useParams, useHistory, useLocation } from 'react-router-dom';

import TreeView from '@material-ui/lab/TreeView';
import TreeItem from '@material-ui/lab/TreeItem';
import { green, red } from '@material-ui/core/colors';
import SvgIcon from '@material-ui/core/SvgIcon';
import { fade, makeStyles, withStyles } from '@material-ui/core/styles';
import { map, remove, pick, omit } from 'lodash';
import Style from './style';

function ViewRules(props) {
  const { editData, field } = props;
  const classes = Style();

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
          border: `1px solid ${
            rulesConfiguration &&
            Object.keys(rulesConfiguration).includes('conditionResult')
              ? rulesConfiguration.conditionResult &&
                rulesConfiguration.conditionResult === true
                ? green[500]
                : red[500]
              : '#e0e0e0'
          }`,
          marginLeft: `${marginR - 5}px`,
          width: '90%',
          marginRight: 10,
        }}
        container
        //className={classes.lineStyle}
        spacing={1}
      >
        {rulesConfiguration && rulesConfiguration.booleanOperator && (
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
                      style={{
                        marginBottom: 15,
                        marginLeft: `${marginR - 5}px`,
                      }}
                      container
                      spacing={1}
                    >
                      <Grid
                        item
                        xs={12}
                        className={classes.lineStyle}
                        style={{
                          marginLeft: `${-marginR - 6}px`,
                          top: 20,
                        }}
                      ></Grid>
                      <Grid
                        item
                        xs={12}
                        className={classes.nodeIDStyle}
                        style={{
                          marginLeft: `${-marginR + 7}px`,
                          top: 20,
                        }}
                      >
                     
                        <Typography
                          variant='caption'
                          //style={{ backgroundColor: '#bbdefb' }}
                        >
                          {statement &&
                            statement.parentId &&
                            statement.parentId
                              .split('_')
                              .join('.')
                              .slice(2, statement.parentId.length)}
                        </Typography>
                      </Grid>
                     
                      {generateReadableSentence(
                        statement,
                        defaultDocuments,
                        marginR
                      )}

                      {lastStatement === false && (
                        <Typography
                          variant='body2'
                          className={classes.booleanText}
                          style={{
                            marginTop: 5,
                            marginLeft: `${marginR - 15}px`,
                          }}
                        >{`${rulesConfiguration.booleanOperator}`}</Typography>
                      )}
                    </Grid>
                  </Fragment>
                );
              } else {
                return (
                  <Grid item xs={12} style={{ marginLeft: `${marginR}px` }}>
                    <Grid
                      item
                      xs={12}
                      className={classes.lineStyle}
                      style={{
                        marginLeft: `${-marginR - 6}px`,
                      }}
                    ></Grid>
                    <Grid
                      item
                      xs={12}
                      className={classes.nodeIDStyle}
                      style={{
                        marginLeft: `${-marginR + 7}px`,
                        top: 15,
                      }}
                    >
                      
                      <Typography
                        variant='caption'
                        //style={{ backgroundColor: '#bbdefb' }}
                      >
                        {statement &&
                          statement.parentId &&
                          statement.parentId.length > 0 &&
                          statement.parentId
                            .split('_')
                            .join('.')
                            .slice(2, statement.parentId.length)}
                      </Typography>
                    </Grid>
                    {frameSentence(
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
                {frameSentence(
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
      typeof word === 'string'
        ? word[0].toUpperCase() + word.slice(1, word.length)
        : Array.isArray(word)
        ? word.map((w) => w[0].toUpperCase() + w.slice(1, w.length))
        : typeof word === 'object' && 'name' in word
        ? word['name'][0].toUpperCase() +
          word['name'].slice(1, word['name'].length)
        : word;
    return resultValue;
  };

  const bold = (text, fontWeight = 400, list) => {
    const resultText =
      typeof text === 'string'
        ? capitalize(text)
        : text && 'name' in text && text['name']
        ? capitalize(text['name'])
        : '';
    return (
      <LightTooltip
        title={
          list ? (
            <div
              style={{
                height: `${list && list.length > 10 ? '250px' : '175px'}`,
                overflow: 'auto',
              }}
            >
              {list &&
                Array.isArray(list) &&
                list
                  .slice(3, list.length)
                  .map((item) => (
                    <Typography variant='subtitle2'>
                      {capitalize(item)}{' '}
                    </Typography>
                  ))}
            </div>
          ) : (
            ''
          )
        }
        interactive={true}
        placement='top'
      >
        <Box
          key={`${resultText.slice(0, 5)}`}
          display='inline'
          className={classes.linkText}
          style={{
            fontWeight: `${fontWeight}`,
            color: '#3f50b5',
          }}
        >
          {resultText}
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
    ) : textList && 'name' in textList && textList['name'] ? (
      <Box
        key={`${
          String(textList['name'])
            ? String(textList['name']).slice(0, 5)
            : 'textList'
        }`}
        display='inline'
        style={{
          backgroundColor: '#e0e0e0',
          borderRadius: 5,
          margin: 5,
          marginBottom: 10,
          fontWeight: `${fontWeight}`,
        }}
      >
        {textList['name'] === 'string'
          ? capitalize(textList['name'])
          : String(textList['name'])}
      </Box>
    ) : (
      textList &&
      textList.length > 0 &&
      textList.map((text, index) => {
        const resultText =
          typeof text === 'string'
            ? capitalize(text)
            : text && 'name' in text && text['name']
            ? capitalize(text['name'])
            : '';
        return (
          <Box
            key={`${resultText.slice(0, 5)}_${index}`}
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
            {resultText}
          </Box>
        );
      })
    );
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
              border: `1px solid ${
                statement &&
                Object.keys(statement).includes('conditionResult')
                  ? statement.conditionResult === true
                    ? green[500]
                    : statement.conditionResult === false
                    ? red[500]
                    : '#e0e0e0'
                  : '#e0e0e0'
              }`,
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
              {statement &&
                statement.entityName === 'document' &&
                ` should be present.`}
              {statement &&
                statement.entityName !== 'document' &&
                ` should be present in `}
              {statement &&
                statement.entityName !== 'document' &&
                documentNames !== 'any documents.' &&
                `the documents:`}
              {statement && statement.entityName !== 'document'
                ? documentNames &&
                  documentNames.length > 0 &&
                  documentNames !== 'any documents.' &&
                  documentNames.length > 3
                  ? highlightWords(documentNames.slice(0, 2))
                  : highlightWords(documentNames)
                : ''}
              {statement &&
                statement.entityName !== 'document' &&
                documentNames !== 'any documents.' &&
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
              border: `1px solid ${
                statement &&
                Object.keys(statement).includes('conditionResult')
                  ? statement.conditionResult === true
                    ? green[500]
                    : statement.conditionResult === false
                    ? red[500]
                    : '#e0e0e0'
                  : '#e0e0e0'
              }`,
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
              {statement &&
                statement.entityName === 'document' &&
                ` should be present.`}
              {statement &&
                statement.entityName !== 'document' &&
                ` should be present in `}
              {statement &&
                statement.entityName !== 'document' &&
                documentNames !== 'any documents.' &&
                `the documents: `}
              {statement && statement.entityName !== 'document'
                ? documentNames &&
                  documentNames.length > 0 &&
                  documentNames !== 'any documents.' &&
                  documentNames.length > 3
                  ? highlightWords(documentNames.slice(0, 2))
                  : highlightWords(documentNames)
                : ''}
              {statement &&
                statement.entityName !== 'document' &&
                documentNames !== 'any documents.' &&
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
              border: `1px solid ${
                statement &&
                Object.keys(statement).includes('conditionResult')
                  ? statement.conditionResult === true
                    ? green[500]
                    : statement.conditionResult === false
                    ? red[500]
                    : '#e0e0e0'
                  : '#e0e0e0'
              }`,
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
      (statement.operator === 'VALUE_EQUAL_TO' || statement.operator === 'VALUE_NOT_EQUAL_TO')
    ) {
      return (
        <Grid item xs={11}>
          <Grid
            item
            xs={12}
            style={{
              border: `1px solid ${
                statement &&
                Object.keys(statement).includes('conditionResult')
                  ? statement.conditionResult === true
                    ? green[500]
                    : statement.conditionResult === false
                    ? red[500]
                    : '#e0e0e0'
                  : '#e0e0e0'
              }`,
              padding: 10,
              marginBottom: 10,
            }}
          >
            <Typography variant='body2' gutterBottom>
              {highlightWords(statement.valueToCompare)}
              {statement.operator === 'VALUE_EQUAL_TO' ? ` should be equal to` :` should be not equal to`}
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
              border: `1px solid ${
                statement &&
                Object.keys(statement).includes('conditionResult')
                  ? statement.conditionResult === true
                    ? green[500]
                    : statement.conditionResult === false
                    ? red[500]
                    : '#e0e0e0'
                  : '#e0e0e0'
              }`,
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
              border: `1px solid ${
                statement &&
                Object.keys(statement).includes('conditionResult')
                  ? statement.conditionResult === true
                    ? green[500]
                    : statement.conditionResult === false
                    ? red[500]
                    : '#e0e0e0'
                  : '#e0e0e0'
              }`,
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
      (statement.operator === 'VALUE_IN' || statement.operator === 'VALUE_NOT_IN')
    ) {
      return (
        <Grid item xs={11} container>
          <Grid
            item
            xs={12}
            style={{
              border: `1px solid ${
                statement &&
                Object.keys(statement).includes('conditionResult')
                  ? statement.conditionResult === true
                    ? green[500]
                    : statement.conditionResult === false
                    ? red[500]
                    : '#e0e0e0'
                  : '#e0e0e0'
              }`,
              padding: 10,
              marginBottom: 10,
            }}
          >
            <Typography variant='body2' gutterBottom>
              {highlightWords(statement.valueToCompare)}
              {statement.operator === 'VALUE_IN' ? ` should present in ` : ` should not present in `}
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

  return (
    <Grid
      container
      direction='column'
      spacing={3}
      style={{ paddingBottom: 10, marginLeft: 5 }}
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

export default ViewRules;
