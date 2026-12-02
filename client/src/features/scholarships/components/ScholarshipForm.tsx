import { useState, type ChangeEvent, type FormEvent } from 'react'
import type { ScholarshipInput } from '../../../types'
import { FUNDING_TYPES, STUDY_LEVELS } from '../../../types'
import { FIELD_OPTIONS, FUNDING_LABELS, LEVEL_LABELS } from '../constants'
import { ANY_COUNTRY, COUNTRIES, getFlag } from '../countries'
import { todayDateInputValue } from '../../../lib/format'
import {
  EMPTY_FORM,
  validateScholarshipForm,
  type ScholarshipFormErrors,
  type ScholarshipFormValues,
} from '../schema'

interface ScholarshipFormProps {
  initialValues?: ScholarshipFormValues
  submitLabel: string
  isSubmitting: boolean
  serverError?: string | null
  onSubmit: (input: ScholarshipInput) => void
  onCancel: () => void
}

type FieldName = keyof ScholarshipFormValues

// ฟอร์มเดียวใช้ทั้งหน้า "โพสต์ทุน" (Create) และ "แก้ไขโพสต์" (Update)
export default function ScholarshipForm({
  initialValues = EMPTY_FORM,
  submitLabel,
  isSubmitting,
  serverError,
  onSubmit,
  onCancel,
}: ScholarshipFormProps): React.JSX.Element {
  const [values, setValues] = useState<ScholarshipFormValues>(initialValues)
  const [errors, setErrors] = useState<ScholarshipFormErrors>({})

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>): void => {
    const name = event.target.name as FieldName
    setValues((prev) => ({ ...prev, [name]: event.target.value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    const result = validateScholarshipForm(values)
    if (!result.success) {
      setErrors(result.errors)
      return
    }
    onSubmit(result.data)
  }

  const fieldError = (name: FieldName): React.JSX.Element | null =>
    errors[name] ? <p className="label text-error">{errors[name]}</p> : null

  // เขียนชื่อ class เต็ม ๆ เพื่อให้ Tailwind scan เจอ
  const ERROR_CLASS: Record<'input' | 'select' | 'textarea', string> = {
    input: 'input-error',
    select: 'select-error',
    textarea: 'textarea-error',
  }
  const inputClass = (name: FieldName, base: 'input' | 'select' | 'textarea'): string =>
    `${base} w-full ${errors[name] ? ERROR_CLASS[base] : ''}`

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {serverError && (
        <div role="alert" className="alert alert-error alert-soft">
          <span>{serverError}</span>
        </div>
      )}

      <section className="card border border-base-300 bg-base-100">
        <div className="card-body">
          <h2 className="card-title text-base">ข้อมูลทั่วไป</h2>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <fieldset className="fieldset sm:col-span-2">
              <legend className="fieldset-legend">ชื่อทุน *</legend>
              <input name="title" className={inputClass('title', 'input')} placeholder="เช่น ทุนเรียนดีเพื่อชุมชน ปี 2027" value={values.title} onChange={handleChange} />
              {fieldError('title')}
            </fieldset>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">ผู้ให้ทุน *</legend>
              <input name="provider" className={inputClass('provider', 'input')} placeholder="ชื่อหน่วยงาน / มูลนิธิ" value={values.provider} onChange={handleChange} />
              {fieldError('provider')}
            </fieldset>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">ประเทศที่ศึกษา *</legend>
              <select name="country" className={inputClass('country', 'select')} value={values.country} onChange={handleChange}>
                <option value="" disabled>เลือกประเทศ</option>
                <optgroup label="แนะนำ">
                  <option value="Thailand">{getFlag('Thailand')} Thailand</option>
                  <option value={ANY_COUNTRY}>🌏 {ANY_COUNTRY}</option>
                </optgroup>
                <optgroup label="ทุกประเทศ (A-Z)">
                  {COUNTRIES.map((country) => (
                    <option key={country.code} value={country.name}>{getFlag(country.name)} {country.name}</option>
                  ))}
                </optgroup>
                {/* โพสต์เก่าที่ใช้ชื่อประเทศนอกรายการ ยังแก้ไขได้ */}
                {values.country && values.country !== ANY_COUNTRY && !COUNTRIES.some((country) => country.name === values.country) && (
                  <option value={values.country}>{values.country}</option>
                )}
              </select>
              {fieldError('country')}
            </fieldset>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">ระดับการศึกษา *</legend>
              <select name="level" className={inputClass('level', 'select')} value={values.level} onChange={handleChange}>
                <option value="" disabled>เลือกระดับการศึกษา</option>
                {STUDY_LEVELS.map((level) => (
                  <option key={level} value={level}>{LEVEL_LABELS[level]}</option>
                ))}
              </select>
              {fieldError('level')}
            </fieldset>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">สาขาวิชา *</legend>
              <select name="fieldOfStudy" className={inputClass('fieldOfStudy', 'select')} value={values.fieldOfStudy} onChange={handleChange}>
                <option value="" disabled>เลือกสาขาวิชา</option>
                {FIELD_OPTIONS.map((field) => (
                  <option key={field} value={field}>{field}</option>
                ))}
              </select>
              {fieldError('fieldOfStudy')}
            </fieldset>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">ประเภททุน *</legend>
              <select name="fundingType" className={inputClass('fundingType', 'select')} value={values.fundingType} onChange={handleChange}>
                <option value="" disabled>เลือกประเภททุน</option>
                {FUNDING_TYPES.map((type) => (
                  <option key={type} value={type}>{FUNDING_LABELS[type]}</option>
                ))}
              </select>
              {fieldError('fundingType')}
            </fieldset>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">มูลค่าทุน (ไม่บังคับ)</legend>
              <input name="amount" className={inputClass('amount', 'input')} placeholder="เช่น 20,000 บาท/ปี" value={values.amount} onChange={handleChange} />
              {fieldError('amount')}
            </fieldset>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">วันปิดรับสมัคร *</legend>
              <input type="date" name="deadline" min={todayDateInputValue()} className={inputClass('deadline', 'input')} value={values.deadline} onChange={handleChange} />
              {fieldError('deadline')}
            </fieldset>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">ลิงก์สมัคร / เว็บไซต์ทางการ (ไม่บังคับ)</legend>
              <input type="url" name="applyUrl" className={inputClass('applyUrl', 'input')} placeholder="https://..." value={values.applyUrl} onChange={handleChange} />
              {fieldError('applyUrl')}
            </fieldset>
          </div>
        </div>
      </section>

      <section className="card border border-base-300 bg-base-100">
        <div className="card-body">
          <h2 className="card-title text-base">รายละเอียด</h2>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">รายละเอียดทุน *</legend>
            <textarea name="description" rows={5} className={inputClass('description', 'textarea')} placeholder="ทุนนี้ครอบคลุมอะไรบ้าง ระยะเวลา เงื่อนไขหลังรับทุน ฯลฯ" value={values.description} onChange={handleChange} />
            <p className="label">{values.description.trim().length}/5000</p>
            {fieldError('description')}
          </fieldset>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">คุณสมบัติผู้สมัคร *</legend>
            <textarea name="eligibility" rows={4} className={inputClass('eligibility', 'textarea')} placeholder="อายุ เกรดเฉลี่ย ผลภาษา สัญชาติ ฯลฯ" value={values.eligibility} onChange={handleChange} />
            {fieldError('eligibility')}
          </fieldset>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={isSubmitting}>
          ยกเลิก
        </button>
        <button type="submit" className="btn btn-primary sm:min-w-40" disabled={isSubmitting}>
          {isSubmitting && <span className="loading loading-spinner loading-sm" />}
          {submitLabel}
        </button>
      </div>
    </form>
  )
}
