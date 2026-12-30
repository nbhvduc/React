import { useCallback, useEffect, useState } from "react";

import { getBasicInfoAPI } from "../userFetchAPI/basicInfoAPI";

interface Employee {
  name: string;
  role_label: string;
  email: string;
  employee_code: string;
  birthday: string;
  phone: string;
  salary_type_label: number;
  base_salary: number;
  allowance: number;
  night_pay: number;
  holiday_pay: number;
  overtime_pay: number;
}

export function useEmployeeInfo() {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const getEmployee = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  useEffect(() => {
    let isActive = true;
    const fetchEmployee = async () => {
      try {
        const data = await getBasicInfoAPI();
        if (!isActive) return;
        setEmployee(data);
      } catch (error: unknown) {
        if (!isActive) return;
        console.log(error);
      }
    };
    void fetchEmployee();
    return () => {
      isActive = false;
    };
  }, [refreshKey]);

  return {
    employee,
    getEmployee,
  };
}
