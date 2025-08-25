import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Modal, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Step2Data, WizardContributor, PersonRef, ContributorRole } from '../../types/Wizard';
import { useDirectoryStore } from '../../stores/useDirectoryStore';
import { useAuth } from '../../hooks/useAuth';

interface Step2ContributorsProps {
  data: Step2Data;
  onChange: (data: Partial<Step2Data>) => void;
}

interface AddContributorModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (contributor: WizardContributor) => void;
}

const AddContributorModal: React.FC<AddContributorModalProps> = ({ visible, onClose, onAdd }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PersonRef[]>([]);
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [guestData, setGuestData] = useState({
    name: '',
    email: '',
    phone: '',
    ipi: '',
    proStatus: 'unknown' as 'yes' | 'no' | 'unknown',
    pro: '',
  });
  
  const { search } = useDirectoryStore();

  useEffect(() => {
    if (searchQuery.trim()) {
      const results = search(searchQuery);
      setSearchResults(results);
      setShowGuestForm(results.length === 0);
    } else {
      setSearchResults([]);
      setShowGuestForm(false);
    }
  }, [searchQuery, search]);

  const handleSelectUser = (person: PersonRef) => {
    const contributor: WizardContributor = {
      person,
      role: 'Author',
      pct: 0,
    };
    onAdd(contributor);
    onClose();
  };

  const handleAddGuest = () => {
    if (!guestData.name || (!guestData.email && !guestData.phone && !guestData.ipi)) {
      Alert.alert('Missing Information', 'Please provide a name and at least one contact method (email, phone, or IPI).');
      return;
    }

    const person: PersonRef = {
      kind: 'guest',
      name: guestData.name,
      email: guestData.email || undefined,
      phone: guestData.phone || undefined,
      ipi: guestData.ipi || undefined,
      proStatus: guestData.proStatus,
      pro: guestData.proStatus === 'yes' ? guestData.pro || undefined : undefined,
    };

    const contributor: WizardContributor = {
      person,
      role: 'Author',
      pct: 0,
    };
    
    onAdd(contributor);
    onClose();
  };

  const resetModal = () => {
    setSearchQuery('');
    setSearchResults([]);
    setShowGuestForm(false);
    setGuestData({
      name: '',
      email: '',
      phone: '',
      ipi: '',
      proStatus: 'unknown',
      pro: '',
    });
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={{ flex: 1, backgroundColor: 'white' }}>
        <View style={{ 
          flexDirection: 'row', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          padding: 16, 
          borderBottomWidth: 1, 
          borderBottomColor: '#E5E7EB' 
        }}>
          <TouchableOpacity onPress={handleClose}>
            <Text style={{ color: '#3B82F6', fontSize: 16 }}>Cancel</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 18, fontWeight: '600' }}>Add Co-writer</Text>
          <View style={{ width: 64 }} />
        </View>

        <ScrollView style={{ flex: 1, padding: 16 }}>
          {/* Search */}
          <View style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 16, fontWeight: '500', color: '#374151', marginBottom: 8 }}>
              Search for existing user
            </Text>
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search by @handle, email, phone, IPI, or name"
              style={{
                borderWidth: 1,
                borderColor: '#D1D5DB',
                borderRadius: 8,
                paddingHorizontal: 16,
                paddingVertical: 12,
                fontSize: 16,
              }}
            />
          </View>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <View style={{ marginBottom: 24 }}>
              <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280', marginBottom: 8 }}>Results</Text>
              {searchResults.map((person, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleSelectUser(person)}
                  style={{
                    borderWidth: 1,
                    borderColor: '#E5E7EB',
                    borderRadius: 8,
                    padding: 12,
                    marginBottom: 8,
                  }}
                >
                  <Text style={{ fontWeight: '500', color: '#1F2937' }}>{person.name}</Text>
                  {person.kind === 'user' && person.handle && (
                    <Text style={{ color: '#3B82F6', fontSize: 14 }}>{person.handle}</Text>
                  )}
                  {person.email && (
                    <Text style={{ color: '#6B7280', fontSize: 14 }}>{person.email}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Guest Form */}
          {(showGuestForm || searchQuery.trim() === '') && (
            <View>
              <Text style={{ fontSize: 16, fontWeight: '500', color: '#374151', marginBottom: 16 }}>
                Or add as guest
              </Text>

              <View style={{ marginBottom: 16 }}>
                <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280', marginBottom: 8 }}>Name *</Text>
                <TextInput
                  value={guestData.name}
                  onChangeText={(text) => setGuestData(prev => ({ ...prev, name: text }))}
                  placeholder="Full name"
                  style={{
                    borderWidth: 1,
                    borderColor: '#D1D5DB',
                    borderRadius: 8,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    fontSize: 16,
                  }}
                />
              </View>

              <View style={{ marginBottom: 16 }}>
                <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280', marginBottom: 8 }}>Email</Text>
                <TextInput
                  value={guestData.email}
                  onChangeText={(text) => setGuestData(prev => ({ ...prev, email: text }))}
                  placeholder="email@example.com"
                  keyboardType="email-address"
                  style={{
                    borderWidth: 1,
                    borderColor: '#D1D5DB',
                    borderRadius: 8,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    fontSize: 16,
                  }}
                />
              </View>

              <View style={{ marginBottom: 16 }}>
                <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280', marginBottom: 8 }}>Phone</Text>
                <TextInput
                  value={guestData.phone}
                  onChangeText={(text) => setGuestData(prev => ({ ...prev, phone: text }))}
                  placeholder="+1-555-0123"
                  keyboardType="phone-pad"
                  style={{
                    borderWidth: 1,
                    borderColor: '#D1D5DB',
                    borderRadius: 8,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    fontSize: 16,
                  }}
                />
              </View>

              <View style={{ marginBottom: 16 }}>
                <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280', marginBottom: 8 }}>IPI/CAE</Text>
                <TextInput
                  value={guestData.ipi}
                  onChangeText={(text) => setGuestData(prev => ({ ...prev, ipi: text }))}
                  placeholder="123456789"
                  style={{
                    borderWidth: 1,
                    borderColor: '#D1D5DB',
                    borderRadius: 8,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    fontSize: 16,
                  }}
                />
              </View>

              {/* PRO Status */}
              <View style={{ marginBottom: 16 }}>
                <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280', marginBottom: 8 }}>
                  Does this co-writer have a PRO membership?
                </Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {[
                    { label: 'Yes', value: 'yes' as const },
                    { label: 'No', value: 'no' as const },
                    { label: "I don't know", value: 'unknown' as const },
                  ].map((option) => (
                    <TouchableOpacity
                      key={option.value}
                      onPress={() => setGuestData(prev => ({ 
                        ...prev, 
                        proStatus: option.value,
                        pro: option.value === 'yes' ? prev.pro : ''
                      }))}
                      style={{
                        flex: 1,
                        paddingVertical: 8,
                        paddingHorizontal: 12,
                        borderRadius: 8,
                        borderWidth: 1,
                        borderColor: guestData.proStatus === option.value ? '#3B82F6' : '#D1D5DB',
                        backgroundColor: guestData.proStatus === option.value ? '#EFF6FF' : 'white',
                      }}
                    >
                      <Text style={{
                        textAlign: 'center',
                        fontSize: 14,
                        fontWeight: '500',
                        color: guestData.proStatus === option.value ? '#1D4ED8' : '#374151',
                      }}>
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {guestData.proStatus === 'yes' && (
                  <View style={{ marginTop: 12 }}>
                    <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280', marginBottom: 8 }}>PRO Name</Text>
                    <TextInput
                      value={guestData.pro}
                      onChangeText={(text) => setGuestData(prev => ({ ...prev, pro: text }))}
                      placeholder="ASCAP, BMI, SESAC, etc."
                      style={{
                        borderWidth: 1,
                        borderColor: '#D1D5DB',
                        borderRadius: 8,
                        paddingHorizontal: 16,
                        paddingVertical: 12,
                        fontSize: 16,
                      }}
                    />
                  </View>
                )}

                {guestData.proStatus === 'no' && (
                  <Text style={{ fontSize: 12, color: '#9CA3AF', marginTop: 8 }}>
                    We'll include PRO signup information in their invite.
                  </Text>
                )}

                {guestData.proStatus === 'unknown' && (
                  <Text style={{ fontSize: 12, color: '#9CA3AF', marginTop: 8 }}>
                    We'll ask them during split verification.
                  </Text>
                )}
              </View>

              <TouchableOpacity
                onPress={handleAddGuest}
                style={{
                  backgroundColor: '#3B82F6',
                  borderRadius: 8,
                  paddingVertical: 12,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: 'white', fontWeight: '600' }}>Add Guest</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
};

const ContributorCard: React.FC<{
  contributor: WizardContributor;
  index: number;
  isInitiator: boolean;
  onChange: (index: number, updates: Partial<WizardContributor>) => void;
  onRemove: (index: number) => void;
}> = ({ contributor, index, isInitiator, onChange, onRemove }) => {
  return (
    <View style={{
      borderWidth: 1,
      borderColor: '#E5E7EB',
      borderRadius: 8,
      padding: 16,
      marginBottom: 12,
      backgroundColor: 'white',
    }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '600', color: '#1F2937' }}>{contributor.person.name}</Text>
          {contributor.person.kind === 'user' && contributor.person.handle && (
            <Text style={{ color: '#3B82F6', fontSize: 14 }}>{contributor.person.handle}</Text>
          )}
          {contributor.person.email && (
            <Text style={{ color: '#6B7280', fontSize: 14 }}>{contributor.person.email}</Text>
          )}
          {isInitiator && (
            <View style={{ 
              backgroundColor: '#DBEAFE', 
              borderRadius: 4, 
              paddingHorizontal: 8, 
              paddingVertical: 4, 
              marginTop: 4, 
              alignSelf: 'flex-start' 
            }}>
              <Text style={{ color: '#1D4ED8', fontSize: 12, fontWeight: '500' }}>You</Text>
            </View>
          )}
        </View>
        
        {!isInitiator && (
          <TouchableOpacity
            onPress={() => onRemove(index)}
            style={{ padding: 4 }}
          >
            <Ionicons name="close-circle" size={20} color="#EF4444" />
          </TouchableOpacity>
        )}
      </View>

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280', marginBottom: 4 }}>Role</Text>
          <View style={{ borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8 }}>
            <TouchableOpacity style={{ paddingHorizontal: 12, paddingVertical: 8 }}>
              <Text style={{ color: '#1F2937' }}>{contributor.role}</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={{ width: 80 }}>
          <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280', marginBottom: 4 }}>%</Text>
          <TextInput
            value={String(contributor.pct)}
            onChangeText={(text) => {
              const pct = parseFloat(text) || 0;
              onChange(index, { pct: Math.max(0, Math.min(100, pct)) });
            }}
            keyboardType="numeric"
            style={{
              borderWidth: 1,
              borderColor: '#D1D5DB',
              borderRadius: 8,
              paddingHorizontal: 12,
              paddingVertical: 8,
              textAlign: 'center',
            }}
          />
        </View>
      </View>
    </View>
  );
};

export const Step2Contributors: React.FC<Step2ContributorsProps> = ({ data, onChange }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const { user } = useAuth();

  // Ensure current user is always included as initiator
  useEffect(() => {
    if (user && data.contributors.length === 0) {
      const initiatorContributor: WizardContributor = {
        person: {
          kind: 'user',
          userId: user.id,
          name: user.name || 'You',
          email: user.email,
        },
        role: 'Author',
        pct: 100,
      };
      onChange({ contributors: [initiatorContributor] });
    }
  }, [user, data.contributors.length, onChange]);

  const total = data.contributors.reduce((sum, c) => sum + c.pct, 0);
  const remaining = 100 - total;
  const isValid = Math.abs(total - 100) < 0.01;

  const handleContributorChange = (index: number, updates: Partial<WizardContributor>) => {
    const newContributors = [...data.contributors];
    newContributors[index] = { ...newContributors[index], ...updates };
    onChange({ contributors: newContributors });
  };

  const handleRemoveContributor = (index: number) => {
    if (index === 0) return; // Can't remove initiator
    const newContributors = data.contributors.filter((_, i) => i !== index);
    onChange({ contributors: newContributors });
  };

  const handleAddContributor = (newContributor: WizardContributor) => {
    // Check for duplicates
    const isDuplicate = data.contributors.some(existing => {
      const existingPerson = existing.person;
      const newPerson = newContributor.person;
      
      // Check userId
      if (existingPerson.kind === 'user' && newPerson.kind === 'user') {
        return existingPerson.userId === newPerson.userId;
      }
      
      // Check email/phone/ipi
      if (existingPerson.email && newPerson.email) {
        return existingPerson.email.toLowerCase() === newPerson.email.toLowerCase();
      }
      if (existingPerson.phone && newPerson.phone) {
        return existingPerson.phone.replace(/\D/g, '') === newPerson.phone.replace(/\D/g, '');
      }
      if (existingPerson.ipi && newPerson.ipi) {
        return existingPerson.ipi.toUpperCase() === newPerson.ipi.toUpperCase();
      }
      
      return false;
    });

    if (isDuplicate) {
      Alert.alert('Duplicate Contributor', 'This person is already added as a contributor.');
      return;
    }

    // Adjust percentages if needed
    const adjustedContributor = {
      ...newContributor,
      pct: remaining > 0 ? Math.min(remaining, 50) : 0,
    };
    
    onChange({ contributors: [...data.contributors, adjustedContributor] });
  };

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingVertical: 24 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1F2937', marginBottom: 8 }}>
        Who wrote this song?
      </Text>
      <Text style={{ color: '#6B7280', marginBottom: 24 }}>
        Add all writers and composers who contributed to this song.
      </Text>

      {/* Add Co-writer Button */}
      <TouchableOpacity
        onPress={() => setShowAddModal(true)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 2,
          borderStyle: 'dashed',
          borderColor: '#93C5FD',
          borderRadius: 8,
          paddingVertical: 16,
          marginBottom: 16,
        }}
      >
        <Ionicons name="add-circle-outline" size={24} color="#3B82F6" />
        <Text style={{ marginLeft: 8, color: '#3B82F6', fontWeight: '500' }}>Add co-writer</Text>
      </TouchableOpacity>

      {/* Contributors */}
      {data.contributors.map((contributor, index) => (
        <ContributorCard
          key={index}
          contributor={contributor}
          index={index}
          isInitiator={index === 0}
          onChange={handleContributorChange}
          onRemove={handleRemoveContributor}
        />
      ))}

      {/* Total Display */}
      <View style={{
        borderWidth: 1,
        borderRadius: 8,
        padding: 16,
        marginTop: 16,
        borderColor: isValid ? '#10B981' : '#EF4444',
        backgroundColor: isValid ? '#ECFDF5' : '#FEF2F2',
      }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontWeight: '500', color: '#374151' }}>Total:</Text>
          <Text style={{
            fontWeight: 'bold',
            fontSize: 18,
            color: isValid ? '#059669' : '#DC2626',
          }}>
            {total.toFixed(1)}%
          </Text>
        </View>
        {remaining !== 0 && (
          <Text style={{
            fontSize: 14,
            marginTop: 4,
            color: remaining > 0 ? '#D97706' : '#DC2626',
          }}>
            {remaining > 0 ? `${remaining.toFixed(1)}% remaining` : `Over by ${Math.abs(remaining).toFixed(1)}%`}
          </Text>
        )}
        {!isValid && (
          <Text style={{ color: '#DC2626', fontSize: 14, marginTop: 8 }}>
            Total must equal exactly 100.0% to continue.
          </Text>
        )}
      </View>

      <AddContributorModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddContributor}
      />
    </ScrollView>
  );
};