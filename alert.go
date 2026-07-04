package main

import (
	"context"
	"fmt"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// AlertType represents different types of alerts
type AlertType string

const (
	AlertInfo     AlertType = "info"
	AlertWarning  AlertType = "warning" 
	AlertError    AlertType = "error"
	AlertSuccess  AlertType = "success"
	AlertQuestion AlertType = "question"
)

// DialogButton represents dialog button options
type DialogButton struct {
	Text  string `json:"text"`
	Value string `json:"value"`
}

// AlertService handles all alert and dialog functionality
type AlertService struct {
	ctx context.Context
}

// NewAlertService creates a new alert service
func NewAlertService() *AlertService {
	return &AlertService{}
}

// Startup initializes the service
func (a *AlertService) Startup(ctx context.Context) {
	a.ctx = ctx
}

// ShowInfoAlert shows an information alert
func (a *AlertService) ShowInfoAlert(title, message string) {
	runtime.MessageDialog(a.ctx, runtime.MessageDialogOptions{
		Type:    runtime.InfoDialog,
		Title:   title,
		Message: message,
	})
}

// ShowWarningAlert shows a warning alert
func (a *AlertService) ShowWarningAlert(title, message string) {
	runtime.MessageDialog(a.ctx, runtime.MessageDialogOptions{
		Type:    runtime.WarningDialog,
		Title:   title,
		Message: message,
	})
}

// ShowErrorAlert shows an error alert
func (a *AlertService) ShowErrorAlert(title, message string) {
	runtime.MessageDialog(a.ctx, runtime.MessageDialogOptions{
		Type:    runtime.ErrorDialog,
		Title:   title,
		Message: message,
	})
}

// ShowQuestionAlert shows a question dialog and returns the user's choice
func (a *AlertService) ShowQuestionAlert(title, message string) (string, error) {
	result, err := runtime.MessageDialog(a.ctx, runtime.MessageDialogOptions{
		Type:          runtime.QuestionDialog,
		Title:         title,
		Message:       message,
		DefaultButton: "Yes",
		CancelButton:  "No",
	})
	return result, err
}

// ShowCustomAlert shows a custom alert with multiple buttons
func (a *AlertService) ShowCustomAlert(title, message string, buttons []string) (string, error) {
	// For custom buttons, we use the first button as default and last as cancel
	defaultButton := ""
	cancelButton := ""
	
	if len(buttons) > 0 {
		defaultButton = buttons[0]
	}
	if len(buttons) > 1 {
		cancelButton = buttons[len(buttons)-1]
	}
	
	result, err := runtime.MessageDialog(a.ctx, runtime.MessageDialogOptions{
		Type:          runtime.QuestionDialog,
		Title:         title,
		Message:       message,
		Buttons:       buttons,
		DefaultButton: defaultButton,
		CancelButton:  cancelButton,
	})
	return result, err
}

// ShowConfirmDialog shows a confirmation dialog (Yes/No)
func (a *AlertService) ShowConfirmDialog(title, message string) (bool, error) {
	result, err := runtime.MessageDialog(a.ctx, runtime.MessageDialogOptions{
		Type:          runtime.QuestionDialog,
		Title:         title,
		Message:       message,
		DefaultButton: "Yes",
		CancelButton:  "No",
	})
	
	return result == "Yes", err
}

// ShowDeleteConfirmation shows a specific confirmation for delete operations
func (a *AlertService) ShowDeleteConfirmation(itemName string) (bool, error) {
	title := "Confirm Delete"
	message := fmt.Sprintf("Are you sure you want to delete '%s'?\n\nThis action cannot be undone.", itemName)
	
	result, err := runtime.MessageDialog(a.ctx, runtime.MessageDialogOptions{
		Type:          runtime.WarningDialog,
		Title:         title,
		Message:       message,
		Buttons:       []string{"Delete", "Cancel"},
		DefaultButton: "Cancel",
		CancelButton:  "Cancel",
	})
	
	return result == "Delete", err
}

// ShowSaveConfirmation shows a confirmation when there are unsaved changes
func (a *AlertService) ShowSaveConfirmation() (string, error) {
	result, err := runtime.MessageDialog(a.ctx, runtime.MessageDialogOptions{
		Type:          runtime.QuestionDialog,
		Title:         "Unsaved Changes",
		Message:       "You have unsaved changes. What would you like to do?",
		Buttons:       []string{"Save", "Don't Save", "Cancel"},
		DefaultButton: "Save",
		CancelButton:  "Cancel",
	})
	
	return result, err
}

// ShowProgressAlert shows an alert about ongoing operations
func (a *AlertService) ShowProgressAlert(title, message string) {
	// For progress operations, we typically use info dialogs
	runtime.MessageDialog(a.ctx, runtime.MessageDialogOptions{
		Type:    runtime.InfoDialog,
		Title:   title,
		Message: message,
	})
}

// ShowSuccessAlert shows a success message
func (a *AlertService) ShowSuccessAlert(title, message string) {
	runtime.MessageDialog(a.ctx, runtime.MessageDialogOptions{
		Type:    runtime.InfoDialog,
		Title:   title,
		Message: message,
	})
}

// Log functions for development and debugging
func (a *AlertService) LogInfo(message string) {
	runtime.LogInfo(a.ctx, message)
}

func (a *AlertService) LogWarning(message string) {
	runtime.LogWarning(a.ctx, message)
}

func (a *AlertService) LogError(message string) {
	runtime.LogError(a.ctx, message)
}

func (a *AlertService) LogDebug(message string) {
	runtime.LogDebug(a.ctx, message)
}

// ShowFileOperationAlert shows alerts for file operations
func (a *AlertService) ShowFileOperationAlert(operation, filename string, success bool, err error) {
	if success {
		a.ShowSuccessAlert(
			fmt.Sprintf("%s Successful", operation),
			fmt.Sprintf("Successfully %s: %s", operation, filename),
		)
	} else {
		a.ShowErrorAlert(
			fmt.Sprintf("%s Failed", operation),
			fmt.Sprintf("Failed to %s '%s':\n%v", operation, filename, err),
		)
	}
}

// ShowValidationAlert shows validation error messages
func (a *AlertService) ShowValidationAlert(field, message string) {
	a.ShowWarningAlert(
		"Validation Error",
		fmt.Sprintf("Invalid %s: %s", field, message),
	)
}

// ShowNetworkAlert shows network-related alerts
func (a *AlertService) ShowNetworkAlert(operation string, err error) {
	a.ShowErrorAlert(
		"Network Error",
		fmt.Sprintf("Network error during %s:\n%v\n\nPlease check your internet connection and try again.", operation, err),
	)
}

// ShowUpdateAlert shows app update notifications
func (a *AlertService) ShowUpdateAlert(currentVersion, newVersion string) (bool, error) {
	result, err := runtime.MessageDialog(a.ctx, runtime.MessageDialogOptions{
		Type:  runtime.InfoDialog,
		Title: "Update Available",
		Message: fmt.Sprintf("A new version is available!\n\nCurrent version: %s\nNew version: %s\n\nWould you like to update now?", 
			currentVersion, newVersion),
		Buttons:       []string{"Update Now", "Later"},
		DefaultButton: "Update Now",
		CancelButton:  "Later",
	})
	
	return result == "Update Now", err
}

// ShowBatchOperationAlert shows confirmation for batch operations
func (a *AlertService) ShowBatchOperationAlert(operation string, count int) (bool, error) {
	result, err := runtime.MessageDialog(a.ctx, runtime.MessageDialogOptions{
		Type:  runtime.QuestionDialog,
		Title: fmt.Sprintf("Confirm Batch %s", operation),
		Message: fmt.Sprintf("Are you sure you want to %s %d items?\n\nThis operation may take some time to complete.", 
			operation, count),
		Buttons:       []string{"Continue", "Cancel"},
		DefaultButton: "Continue",
		CancelButton:  "Cancel",
	})
	
	return result == "Continue", err
}

// Emit custom alert events to frontend
func (a *AlertService) EmitAlert(alertType AlertType, title, message string) {
	runtime.EventsEmit(a.ctx, "custom:alert", map[string]interface{}{
		"type":    alertType,
		"title":   title,
		"message": message,
	})
}

// Emit toast notification to frontend
func (a *AlertService) EmitToast(alertType AlertType, message string, duration int) {
	runtime.EventsEmit(a.ctx, "toast:show", map[string]interface{}{
		"type":     alertType,
		"message":  message,
		"duration": duration, // milliseconds
	})
}