import React, { useState } from 'react';
import { userAuth } from '../../api/userApi';
import axios from 'axios';
import { authApi } from '../../api/authApi';
import { accessTokenService } from '../../api/accessToken';
import { useAuth } from '../../context/AuthContext';

export const ChangePasswordForm = () => {
  const { setUser } = useAuth();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const isPasswordLong = newPassword.length >= 6;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors({});
    try {
      await userAuth.changePassword(oldPassword, newPassword, confirmation);
      setOldPassword('');
      setNewPassword('');
      setConfirmation('');
      await authApi.logOut();
      accessTokenService.remove();
      setUser(null);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        setErrors(error.response.data.errors ?? {});
      } else {
        setErrors({ form: 'Server is not responding' });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label className="label" htmlFor="oldPassword">
          Old Password
        </label>
        <div className="field has-addons mb-0">
          <div className="control is-expanded">
            <input
              className="input"
              type={showOldPassword ? 'text' : 'password'}
              placeholder="Password"
              id="oldPassword"
              autoComplete="current-password"
              required
              value={oldPassword}
              onChange={(event) => setOldPassword(event.target.value)}
            />
          </div>
          <div className="control">
            <button
              type="button"
              className="button"
              aria-label={showOldPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowOldPassword(!showOldPassword)}
            >
              {showOldPassword ? '🌝' : '🌚'}
            </button>
          </div>
        </div>
        {errors.oldPassword && (
          <p className="help is-danger">{errors.oldPassword}</p>
        )}
      </div>

      <div className="field">
        <label className="label" htmlFor="newPassword">
          New Password
        </label>
        <div className="field has-addons mb-0">
          <div className="control is-expanded">
            <input
              className="input"
              type={showNewPassword ? 'text' : 'password'}
              placeholder="Password"
              id="newPassword"
              autoComplete="new-password"
              required
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
            />
          </div>
          <div className="control">
            <button
              type="button"
              className="button"
              aria-label={showNewPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowNewPassword(!showNewPassword)}
            >
              {showNewPassword ? '🌝' : '🌚'}
            </button>
          </div>
        </div>
        {errors.newPassword && (
          <p className="help is-danger">{errors.newPassword}</p>
        )}
        {isPasswordLong ? (
          <p className="help is-success">At least 6 characters</p>
        ) : (
          <p className="help">At least 6 characters</p>
        )}
      </div>

      <div className="field">
        <label className="label" htmlFor="confirmation">
          Confirmation
        </label>
        <div className="field has-addons mb-0">
          <div className="control is-expanded">
            <input
              className="input"
              type={showConfirmation ? 'text' : 'password'}
              placeholder="Password"
              id="confirmation"
              autoComplete="new-password"
              required
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
            />
          </div>
          <div className="control">
            <button
              type="button"
              className="button"
              aria-label={showConfirmation ? 'Hide password' : 'Show password'}
              onClick={() => setShowConfirmation(!showConfirmation)}
            >
              {showConfirmation ? '🌝' : '🌚'}
            </button>
          </div>
        </div>
        {errors.confirmation && (
          <p className="help is-danger">{errors.confirmation}</p>
        )}
      </div>

      {errors.form && <p className="help is-danger mb-3">{errors.form}</p>}
      <button className="button is-link is-fullwidth" type="submit">
        Save
      </button>
    </form>
  );
};
