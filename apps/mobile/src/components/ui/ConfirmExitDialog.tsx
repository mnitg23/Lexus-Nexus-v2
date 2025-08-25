import React from 'react';
import { Alert } from 'react-native';

interface ConfirmExitDialogProps {
  onConfirm: () => void;
  onCancel?: () => void;
  title?: string;
  message?: string;
}

export const ConfirmExitDialog = ({
  onConfirm,
  onCancel,
  title = "Exit Registration",
  message = "You have unsaved changes. Are you sure you want to exit? Your progress will be lost."
}: ConfirmExitDialogProps) => {
  React.useEffect(() => {
    Alert.alert(
      title,
      message,
      [
        {
          text: "Cancel",
          style: "cancel",
          onPress: onCancel,
        },
        {
          text: "Exit",
          style: "destructive",
          onPress: onConfirm,
        },
      ]
    );
  }, [title, message, onConfirm, onCancel]);

  return null;
};

export const showConfirmExitDialog = (onConfirm: () => void, onCancel?: () => void) => {
  Alert.alert(
    "Exit Registration",
    "You have unsaved changes. Are you sure you want to exit? Your progress will be lost.",
    [
      {
        text: "Cancel",
        style: "cancel",
        onPress: onCancel,
      },
      {
        text: "Exit",
        style: "destructive",
        onPress: onConfirm,
      },
    ]
  );
};