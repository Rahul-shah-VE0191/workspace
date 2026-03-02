import { Injectable } from "@angular/core";
import { RestService } from "../rest.service";
import { HttpClient } from "@angular/common/http";
import { API_URL_CONSTANT } from "../../constants/api-constants";
import { Observable, of, shareReplay, tap } from "rxjs";
interface GraphSeries {
  name: string;
  series: { name: string; value: number }[];
}

interface SavingsResult {
  averageSavings: number;
  averageInternalSavings: number;
  averageExternalSavings: number;
  graphData: GraphSeries[];
}
@Injectable({
  providedIn: "root",
})
export class AnalyticsService {
  // analysticsData: any = {
  //   claimDataList: [
  //     {
  //       id: "YC75_SVfP+ILC1E7+aH62Q==",
  //       intimationNumber: "250001954P-3",
  //       hospitalName:
  //         "DEENANATH MANGESHKAR HOSPITAL AND RESEARCH CENTRE - PUNE",
  //       hospitalCity: "Pune",
  //       hospitalState: "Maharashtra",
  //       productCode: null,
  //       productName: "Health",
  //       policyType: "individual/floater/group",
  //       procedureName: "Medical Management",
  //       illnessName: "COVID-19",
  //       claimType: "Cashless",
  //       rawEnginesSavings: 2,
  //       internalEditorSavings: 3,
  //       externalEditorSavings: 5,
  //       irdaiNonPayableSavings: 0,
  //       internalEditorIrdaiNonPayableSavings: 0,
  //       externalEditorIrdaiNonPayableSavings: 0,
  //       procedureConstructNonPayableSavings: 0,
  //       internalEditorProcedureConstructNonPayableSavings: 0,
  //       externalEditorProcedureConstructNonPayableSavings: 0,
  //       pmlSavings: 0,
  //       internalEditorPmlSavings: 0,
  //       externalEditorPmlSavings: 0,
  //       vneuronSavings: 0,
  //       internalEditorVneuronSavings: 0,
  //       externalEditorVneuronSavings: 0,
  //       tariffSavings: 0,
  //       internalEditorTariffSavings: 0,
  //       externalEditorTariffSavings: 0,
  //       adjudicationStatus: "approved",
  //       dateCreated: "2025-09-30T10:53:58.000+00:00",
  //       dateUpdated: "2025-09-30T16:23:58.000+00:00",
  //     },
  //   ],
  //   trendAnaysis: {
  //     rawEnginesSavings: [1, 2, 3, 4, 5],
  //     internalEditorSavings: [2, 3, 4, 5],
  //     externalEditorSavings: [],
  //     irdaiNonPayableSavings: [1, 2, 3, 4, 5, 6, 7, 9, 10, 14],
  //     procedureConstructNonPayableSavings: [1, 2, 3, 3, 4, 9, 6, 7, 8, 1, 5],
  //     pmlSavings: [1, 4, 5, 6, 7, 9, 10, 2, 3, 4, 5],
  //     vneuronSavings: [1, 2, 3, 4, 4, 5, 6, 7, 9, 10, 5],
  //     tariffSavings: [1, 2.5, 0.9, 4.90, 0.8, 0.08, 6, 7, 9, 100, 5],
  //   },
  //   topProcedures: [
  //     {
  //       procedureName: "Procedure A",
  //       procedureCode: "P001",
  //       averageSavings: 1,
  //       irdaiNonPayableSavings: 0,
  //       procedureConstructNonPayableSavings: 0,
  //       pmlSavings: 0,
  //       vneuronSavings: 0,
  //       tariffSavings: 0,
  //     },
  //     {
  //       procedureName: "Procedure A",
  //       procedureCode: "P001",
  //       averageSavings: 1,
  //       irdaiNonPayableSavings: 0,
  //       procedureConstructNonPayableSavings: 0,
  //       pmlSavings: 0,
  //       vneuronSavings: 0,
  //       tariffSavings: 0,
  //     },
  //   ],
  //   topHospitals: [
  //     {
  //       hospitalName: "hospital A",
  //       hospitalCode: "P001",
  //       averageSavings: 1,
  //       irdaiNonPayableSavings: 0,
  //       procedureConstructNonPayableSavings: 0,
  //       pmlSavings: 0,
  //       vneuronSavings: 0,
  //       tariffSavings: 0,
  //     },
  //     {
  //       hospitalName: "hospital A",
  //       hospitalCode: "P001",
  //       averageSavings: 1,
  //       irdaiNonPayableSavings: 0,
  //       procedureConstructNonPayableSavings: 0,
  //       pmlSavings: 0,
  //       vneuronSavings: 0,
  //       tariffSavings: 0,
  //     },
  //     {
  //       hospitalName: "hospital A",
  //       hospitalCode: "P001",
  //       averageSavings: 1,
  //       irdaiNonPayableSavings: 0,
  //       procedureConstructNonPayableSavings: 0,
  //       pmlSavings: 0,
  //       vneuronSavings: 0,
  //       tariffSavings: 0,
  //     },
  //   ],
  //   topPolicies: [
  //     {
  //       policyName: "policy A",
  //       policyCode: "P001",
  //       averageSavings: 1,
  //       irdaiNonPayableSavings: 0,
  //       procedureConstructNonPayableSavings: 0,
  //       pmlSavings: 0,
  //       vneuronSavings: 0,
  //       tariffSavings: 0,
  //     },
  //     {
  //       policyName: "policy A",
  //       policyCode: "P001",
  //       averageSavings: 1,
  //       irdaiNonPayableSavings: 0,
  //       procedureConstructNonPayableSavings: 0,
  //       pmlSavings: 0,
  //       vneuronSavings: 0,
  //       tariffSavings: 0,
  //     },
  //     {
  //       policyName: "policy A",
  //       policyCode: "P001",
  //       averageSavings: 1,
  //       irdaiNonPayableSavings: 0,
  //       procedureConstructNonPayableSavings: 0,
  //       pmlSavings: 0,
  //       vneuronSavings: 0,
  //       tariffSavings: 0,
  //     },
  //     {
  //       policyName: "policy A",
  //       policyCode: "P001",
  //       averageSavings: 1,
  //       irdaiNonPayableSavings: 0,
  //       procedureConstructNonPayableSavings: 0,
  //       pmlSavings: 0,
  //       vneuronSavings: 0,
  //       tariffSavings: 0,
  //     },
  //   ],
  //   topSavingsBucket: [
  //     {
  //       bucketName: "bucket A",
  //       averageSavings: 1,
  //       rawEngineSavings: 0,
  //       internalEditorSavings: 0,
  //       externalEditorSavings: 0,
  //     },
  //     {
  //       bucketName: "bucket A",
  //       averageSavings: 1,
  //       rawEngineSavings: 0,
  //       internalEditorSavings: 0,
  //       externalEditorSavings: 0,
  //     },
  //     {
  //       bucketName: "bucket A",
  //       averageSavings: 1,
  //       rawEngineSavings: 0,
  //       internalEditorSavings: 0,
  //       externalEditorSavings: 0,
  //     },
  //     {
  //       bucketName: "bucket A",
  //       averageSavings: 1,
  //       rawEngineSavings: 0,
  //       internalEditorSavings: 0,
  //       externalEditorSavings: 0,
  //     },
  //     {
  //       bucketName: "bucket A",
  //       averageSavings: 1,
  //       rawEngineSavings: 0,
  //       internalEditorSavings: 0,
  //       externalEditorSavings: 0,
  //     },
  //     {
  //       bucketName: "bucket A",
  //       averageSavings: 1,
  //       rawEngineSavings: 0,
  //       internalEditorSavings: 0,
  //       externalEditorSavings: 0,
  //     },
  //     {
  //       bucketName: "bucket A",
  //       averageSavings: 1,
  //       rawEngineSavings: 0,
  //       internalEditorSavings: 0,
  //       externalEditorSavings: 0,
  //     },
  //     {
  //       bucketName: "bucket A",
  //       averageSavings: 1,
  //       rawEngineSavings: 0,
  //       internalEditorSavings: 0,
  //       externalEditorSavings: 0,
  //     },
  //     {
  //       bucketName: "bucket A",
  //       averageSavings: 1,
  //       rawEngineSavings: 0,
  //       internalEditorSavings: 0,
  //       externalEditorSavings: 0,
  //     },
  //     {
  //       bucketName: "bucket A",
  //       averageSavings: 1,
  //       rawEngineSavings: 0,
  //       internalEditorSavings: 0,
  //       externalEditorSavings: 0,
  //     },
  //     {
  //       bucketName: "bucket A",
  //       averageSavings: 1,
  //       rawEngineSavings: 0,
  //       internalEditorSavings: 0,
  //       externalEditorSavings: 0,
  //     },
  //     {
  //       bucketName: "bucket A",
  //       averageSavings: 1,
  //       rawEngineSavings: 0,
  //       internalEditorSavings: 0,
  //       externalEditorSavings: 0,
  //     },
  //   ],
  // };

  constructor(private restService: RestService, private http: HttpClient) {}


 private cache = new Map<string, any>();

  postAnalysticData(
    dateFrom: string,
    dateTo: string,
    page: number,
    size: number
  ): Observable<any> {

    const cacheKey = `${dateFrom}|${dateTo}|${page}|${size}`;

    // ✅ Return cached response if exists
    if (this.cache.has(cacheKey)) {
      return of(this.cache.get(cacheKey));
    }

    // 🔄 Else make API call
    return this.restService
      .get(
        `${API_URL_CONSTANT.ANALYSTIC_DATA}?dateFrom=${dateFrom}&page=${page}&size=${size}&dateTo=${dateTo}`
      )
      .pipe(
        tap(response => this.cache.set(cacheKey, response)),
        shareReplay(1)
      );
  }

  // Optional: clear cache if needed
  clearCache() {
    this.cache.clear();
  }





  private hospitals = [
    "Apollo Hospital - Delhi",
    "Fortis Hospital - Bangalore",
    "AIIMS - Delhi",
    "Ruby Hall Clinic - Pune",
    "CMC - Vellore",
    "Narayana Health - Bangalore",
    "Max Healthcare - Mumbai",
    "KEM Hospital - Pune",
    "Tata Memorial Hospital - Mumbai",
    "Sahyadri Hospital - Pune",
  ];

  private cities = [
    "Delhi",
    "Bangalore",
    "Pune",
    "Mumbai",
    "Chennai",
    "Hyderabad",
    "Kolkata",
  ];
  private states = [
    "Delhi",
    "Karnataka",
    "Maharashtra",
    "Tamil Nadu",
    "Telangana",
    "West Bengal",
  ];
  private illness = [
    "COVID-19",
    "Diabetes",
    "Hypertension",
    "Cancer",
    "Flu",
    "Cardiac Arrest",
  ];
  private procedures = [
    "Medical Management",
    "Surgery",
    "Chemotherapy",
    "Dialysis",
    "ICU Care",
  ];

  private randomNumber(min: number, max: number) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  generateRandomClaims(count: number) {
    const data: any[] = [];

    for (let i = 0; i < count; i++) {
      const obj = {
        id: btoa(Math.random().toString()).substring(0, 20),
        intimationNumber: `25000${this.randomNumber(
          1000,
          9999
        )}P-${this.randomNumber(1, 10)}`,
        hospitalName:
          this.hospitals[this.randomNumber(0, this.hospitals.length - 1)],
        hospitalCity: this.cities[this.randomNumber(0, this.cities.length - 1)],
        hospitalState:
          this.states[this.randomNumber(0, this.states.length - 1)],
        productCode: null,
        productName: "Health",
        policyType: ["individual", "floater", "group"][this.randomNumber(0, 2)],
        procedureName:
          this.procedures[this.randomNumber(0, this.procedures.length - 1)],
        illnessName:
          this.illness[this.randomNumber(0, this.illness.length - 1)],
        claimType: ["Cashless", "Reimbursement"][this.randomNumber(0, 1)],
        rawEnginesSavings: this.randomNumber(0, 10),
        internalEditorSavings: this.randomNumber(0, 10),
        externalEditorSavings: this.randomNumber(0, 10),
        irdaiNonPayableSavings: this.randomNumber(0, 5),
        internalEditorIrdaiNonPayableSavings: this.randomNumber(0, 5),
        externalEditorIrdaiNonPayableSavings: this.randomNumber(0, 5),
        procedureConstructNonPayableSavings: this.randomNumber(0, 5),
        internalEditorProcedureConstructNonPayableSavings: this.randomNumber(
          0,
          5
        ),
        externalEditorProcedureConstructNonPayableSavings: this.randomNumber(
          0,
          5
        ),
        pmlSavings: this.randomNumber(0, 5),
        internalEditorPmlSavings: this.randomNumber(0, 5),
        externalEditorPmlSavings: this.randomNumber(0, 5),
        vneuronSavings: this.randomNumber(0, 5),
        internalEditorVneuronSavings: this.randomNumber(0, 5),
        externalEditorVneuronSavings: this.randomNumber(0, 5),
        tariffSavings: this.randomNumber(0, 5),
        internalEditorTariffSavings: this.randomNumber(0, 5),
        externalEditorTariffSavings: this.randomNumber(0, 5),
        adjudicationStatus: ["approved", "pending", "rejected"][
          this.randomNumber(0, 2)
        ],
        dateCreated: this.randomDate(new Date(2020, 0, 1), new Date()),
        dateUpdated: this.randomDate(new Date(2020, 0, 1), new Date()),
      };
      data.push(obj);
    }
    return data;
  }

  randomDate(start: Date, end: Date): string {
    const date = new Date(
      start.getTime() + Math.random() * (end.getTime() - start.getTime())
    );
    return date.toISOString(); // returns ISO string like '2025-10-03T10:08:35.366Z'
  }

  groupByAndAverage(data: any[], groupByField: string): any[] {
    const grouped: { [key: string]: any[] } = {};

    // Group data
    data.forEach((item) => {
      const key = item[groupByField] || "UNKNOWN";
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(item);
    });

    // Compute averages
    const result = Object.keys(grouped).map((key) => {
      const items = grouped[key];
      const count = items.length;

      // Fields to average
      const avgFields = [
        "rawEnginesSavings",
        "internalEditorSavings",
        "irdaiNonPayableSavings",
        "pmlSavings",
        "internalEditorIrdaiNonPayableSavings",
        "externalEditorPmlSavings",
        "vneuronSavings",
        "tariffSavings",
        "internalEditorTariffSavings",
        "externalEditorTariffSavings",
      ];

      const averages: any = {};

      avgFields.forEach((field) => {
        const total = items.reduce((sum, obj) => sum + (obj[field] || 0), 0);
        averages[field] = +(total / count).toFixed(2); // rounded to 2 decimals
      });

      return {
        [groupByField]: key,
        count,
        ...averages,
      };
    });

    return result;
  }

  calculateSavings(masterData: any[], savingsKey: string): SavingsResult {
    if (!masterData || masterData.length === 0) {
      return {
        averageSavings: 0,
        averageInternalSavings: 0,
        averageExternalSavings: 0,
        graphData: [],
      };
    }

    const internalKey = `internalEditor${this.capitalize(savingsKey)}`;
    const externalKey = `externalEditor${this.capitalize(savingsKey)}`;

    let totalSavings = 0;
    let totalInternal = 0;
    let totalExternal = 0;

    const graphData: GraphSeries[] = [
      { name: "saving", series: [] },
      { name: "internal", series: [] },
      { name: "external", series: [] },
    ];

    masterData.forEach((item) => {
      const mainValue = item[savingsKey] || 0;
      const internalValue = item[internalKey] || 0;
      const externalValue = item[externalKey] || 0;

      totalSavings += mainValue;
      totalInternal += internalValue;
      totalExternal += externalValue;

      graphData[0].series.push({ name: item.dateCreated, value: mainValue });
      graphData[1].series.push({
        name: item.dateCreated,
        value: internalValue,
      });
      graphData[2].series.push({
        name: item.dateCreated,
        value: externalValue,
      });
    });

    const n = masterData.length;

    return {
      averageSavings: +(totalSavings / n).toFixed(2),
      averageInternalSavings: +(totalInternal / n).toFixed(2),
      averageExternalSavings: +(totalExternal / n).toFixed(2),
      graphData,
    };
  }

  capitalize(str: string) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

getGraphDataFromArray(
  key: string,
  data: { date: string; value: number; count: number }[]
) {
  if (!Array.isArray(data) || data.length === 0) {
    return {
      dataAveragePercentage: 0,
      graphData: [],
    };
  }

  // 🔹 overall average
  const total = data.reduce((s, d) => s + (d.value || 0), 0);
  const avgRaw = total / data.length;
  const dataAveragePercentage = this.normalizeValue(avgRaw);

  // 🔹 split into 10 parts
  const chunkSize = Math.ceil(data.length / 10);
  const series = [];

  for (let i = 0; i < 10; i++) {
    const chunk = data.slice(i * chunkSize, (i + 1) * chunkSize);
    if (chunk.length === 0) break;

    const chunkTotal = chunk.reduce((s, d) => s + (d.value || 0), 0);
    const chunkAvgRaw = chunkTotal / chunk.length;

    series.push({
      name: (i + 1).toString(),
      value: this.normalizeValue(chunkAvgRaw),
    });
  }

  return {
    dataAveragePercentage,
    graphData: [
      {
        name: key,
        series,
      },
    ],
  };
}

private normalizeValue(value: number): number {
  let v = value * 10;

  if (v < 1) {
    v = v * 100;
  }

  return parseFloat(v.toFixed(2));
}



getGraphDataFromArrayss(key: string, values: number[]) {
    if (!values || values.length === 0) {
      return {
        dataAveragePercentage: 0,
        graphData: [],
      };
    }

    // Calculate average
    const total = values.reduce((sum, v) => sum + v, 0);
    const average = parseFloat((total / values.length).toFixed(2));

    // Build graphData structure
    const graphData = [
      {
        name: key,
        series: values.map((v, i) => ({
          name: (i + 1).toString(),
          value: v,
        })),
      },
    ];

    return {
      dataAveragePercentage: average,
      graphData,
    };
  }



}
