import { useCallback, useEffect, useRef, useState } from "react";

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
  const requestIdRef = useRef(0);

  const getEmployee = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    try {
      const data = await getBasicInfoAPI();
      if (requestId === requestIdRef.current) {
        setEmployee(data);
      }
    } catch (error) {
      if (requestId === requestIdRef.current) {
        console.log(error);
      }
    }
  }, []);

  useEffect(() => {
    void getEmployee();

    return () => {
      requestIdRef.current += 1;
    };
  }, [getEmployee]);

  return {
    employee,
    getEmployee,
  };
}
