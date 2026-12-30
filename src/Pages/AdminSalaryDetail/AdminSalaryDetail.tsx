import { SalaryDetail } from "../SalaryDetail/SalaryDetail";

export function AdminSalaryDetail() {
  return (
    <SalaryDetail
      detailPath="/admin/salary-detail"
      listPath="/admin/salary-list"
    />
  );
}
