import { Eye, EyeOff } from 'lucide-react'
import { forwardRef, useState } from 'react'
import type { AuthInputProps } from '../interfaces/ui'
import { fieldFocus, fieldFocusError, focusRing } from '../styles/focus'

export const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(
  function AuthInput({ id, label, icon, error, type, ...inputProps }, ref) {
    const [showPassword, setShowPassword] = useState(false)
    const isPassword = type === 'password'
    const resolvedType = isPassword && showPassword ? 'text' : type

    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className="text-sm text-gray-400">
          {label}
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
            {icon}
          </span>
          <input
            id={id}
            ref={ref}
            type={resolvedType}
            spellCheck={false}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            {...inputProps}
            className={`bg-dark-bg-darker text-white placeholder-gray-400 rounded-md block w-full text-sm [@media(max-width:639px)]:text-base py-3 pl-10 border autofill:[-webkit-text-fill-color:white] autofill:[caret-color:white] autofill:[transition:background-color_600000s_0s,color_600000s_0s] ${
              isPassword ? 'pr-10' : 'pr-3'
            } ${
              error
                ? `border-red-500 ${fieldFocusError}`
                : `border-dark-field-border ${fieldFocus}`
            } transition-colors duration-150`}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(value => !value)}
              className={`absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors ${focusRing} rounded-sm`}
              title={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
        </div>
        <span id={`${id}-error`} className="text-red-500 text-xs min-h-[1rem]">
          {error?.message ?? ' '}
        </span>
      </div>
    )
  }
)
