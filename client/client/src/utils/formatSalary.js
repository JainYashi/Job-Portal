export const formatSalary = (min, max) => {
  if (!min && !max) return "Salary not disclosed"

  const toLabel = (num) => {
    if (num >= 100000) return `₹${(num / 100000).toFixed(0)}L`
    return `₹${num.toLocaleString("en-IN")}`
  }

  if (min && max) return `${toLabel(min)} – ${toLabel(max)} PA`
  if (min) return `From ${toLabel(min)} PA`
  return `Up to ${toLabel(max)} PA`
}