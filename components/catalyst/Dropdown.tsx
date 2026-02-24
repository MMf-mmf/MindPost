import React, { useState, createContext, useContext, useRef } from 'react';
import { View, Text, Pressable, Modal, FlatList, findNodeHandle, UIManager, Platform } from 'react-native';
import clsx from 'clsx';
import { Button } from './Button'; // Assuming Button is RN compatible
import { Link } from './Link'; // Assuming Link is RN compatible

interface DropdownContextProps {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  triggerRef: React.RefObject<View>;
  menuPosition: { top: number; left: number; width: number };
  setMenuPosition: React.Dispatch<React.SetStateAction<{ top: number; left: number; width: number }>>;
}

const DropdownContext = createContext<DropdownContextProps | undefined>(undefined);

const useDropdown = () => {
  const context = useContext(DropdownContext);
  if (!context) {
    throw new Error('useDropdown must be used within a DropdownProvider');
  }
  return context;
};

// Main Dropdown Container
export function Dropdown({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, width: 0 });
  const triggerRef = useRef<View>(null);

  return (
    <DropdownContext.Provider value={{ isOpen, setIsOpen, triggerRef, menuPosition, setMenuPosition }}>
      <View>{children}</View>
    </DropdownContext.Provider>
  );
}

// Trigger Button
export function DropdownButton({ children, className, ...props }: React.ComponentProps<typeof Button>) {
  const { setIsOpen, triggerRef, setMenuPosition } = useDropdown();

  const onPress = () => {
    if (triggerRef.current) {
      const node = findNodeHandle(triggerRef.current);
      if (node) {
        UIManager.measure(node, (x, y, width, height, pageX, pageY) => {
          // Position menu below the button
          // Adjustments might be needed based on screen dimensions and layout
          setMenuPosition({ top: pageY + height + 5, left: pageX, width: width });
          setIsOpen(true);
        });
      } else {
         // Fallback positioning if measure fails
         console.warn("Could not measure DropdownButton position.");
         setMenuPosition({ top: 50, left: 10, width: 200 }); // Example fallback
         setIsOpen(true);
      }
    } else {
        console.warn("DropdownButton triggerRef is not set.");
        setMenuPosition({ top: 50, left: 10, width: 200 }); // Example fallback
        setIsOpen(true);
    }
  };

  return (
    <View ref={triggerRef} collapsable={false}>
       {/* Ensure the Button component accepts a ref or wraps its content appropriately */}
      <Button onPress={onPress} className={className} {...props}>
        {children}
      </Button>
    </View>
  );
}

// Menu Container (using Modal)
export function DropdownMenu({ children, className }: { children: React.ReactNode; className?: string }) {
  const { isOpen, setIsOpen, menuPosition } = useDropdown();

  if (!isOpen) return null;

  return (
    <Modal
      transparent={true}
      visible={isOpen}
      animationType="fade" // Or "slide", "none"
      onRequestClose={() => setIsOpen(false)}
    >
      {/* Pressable overlay to close the menu when tapping outside */}
      <Pressable className="flex-1" onPress={() => setIsOpen(false)}>
        <View
          style={{ top: menuPosition.top, left: menuPosition.left, minWidth: menuPosition.width }}
          className={clsx(
            'absolute bg-white dark:bg-zinc-800 rounded-lg shadow-lg border border-zinc-200 dark:border-zinc-700 p-1 z-50',
            className
          )}
          // Prevent taps inside the menu from closing it
          onStartShouldSetResponder={() => true}
        >
          {/* Use FlatList or map children directly depending on expected usage */}
          {/* If children are always DropdownItems, mapping might be simpler */}
          {/* If dynamic content, FlatList might be better */}
          {React.Children.map(children, (child) => (
             // Add key prop if mapping
             child
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

// Menu Item
export function DropdownItem({ children, onPress, className, disabled }: { children: React.ReactNode; onPress?: () => void; className?: string; disabled?: boolean }) {
  const { setIsOpen } = useDropdown();

  const handlePress = () => {
    if (disabled) return;
    onPress?.();
    setIsOpen(false); // Close menu on item press
  };

  // Basic styling, adapt as needed
  const baseClasses = 'p-2 rounded';
  const textClasses = 'text-zinc-900 dark:text-white';
  const focusClasses = 'active:bg-blue-500 active:text-white'; // NativeWind uses active: for press state
  const disabledClasses = 'opacity-50';

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      className={clsx(
        baseClasses,
        !disabled && focusClasses, // Apply focus styles only if not disabled
        disabled && disabledClasses,
        className
      )}
    >
      {/* Assuming children is Text or compatible */}
      {typeof children === 'string' ? (
        <Text className={clsx(textClasses, 'text-sm')}>{children}</Text>
      ) : (
        children // Render complex children directly
      )}
    </Pressable>
  );
}

// --- Simplified/Omitted Components ---
// DropdownHeader, DropdownSection, DropdownHeading, DropdownDivider,
// DropdownLabel, DropdownDescription, DropdownShortcut
// These require more complex layout logic (like grid emulation with Flexbox)
// and are omitted for this basic implementation. They can be added back
// with custom View/Text components and appropriate NativeWind styling.

export function DropdownDivider({ className }: { className?: string }) {
    return <View className={clsx("h-px bg-zinc-200 dark:bg-zinc-700 my-1 mx-2", className)} />;
}

// Example Usage (for reference, not part of the component file):
/*
<Dropdown>
  <DropdownButton>Options</DropdownButton>
  <DropdownMenu>
    <DropdownItem onPress={() => console.log('Edit')}>Edit</DropdownItem>
    <DropdownItem onPress={() => console.log('Duplicate')}>Duplicate</DropdownItem>
    <DropdownDivider />
    <DropdownItem onPress={() => console.log('Archive')} disabled>Archive</DropdownItem>
    <DropdownItem onPress={() => console.log('Delete')}>Delete</DropdownItem>
  </DropdownMenu>
</Dropdown>
*/
