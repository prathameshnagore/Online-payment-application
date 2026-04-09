import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';

export const KycVerification = () => {
    const navigate = useNavigate();
    const [status, setStatus] = useState<string>('LOADING');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Form State
    const [aadhaarNumber, setAadhaarNumber] = useState('');
    const [panNumber, setPanNumber] = useState('');
    const [step, setStep] = useState(1);

    // File Upload State
    const [documentFile, setDocumentFile] = useState<File | null>(null);
    const [selfieFile, setSelfieFile] = useState<File | null>(null);

    const handleDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setDocumentFile(e.target.files[0]);
        }
    };

    const handleSelfieChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setSelfieFile(e.target.files[0]);
        }
    };

    useEffect(() => {
        const fetchKycStatus = async () => {
            try {
                const response = await api.get('/users/kyc/status');
                if (response.data.success && response.data.data) {
                    setStatus(response.data.data.status);
                } else {
                    setStatus('UNVERIFIED');
                }
            } catch (error: any) {
                console.error('Error fetching KYC status:', error);
                setStatus('UNVERIFIED');
            } finally {
                setLoading(false);
            }
        };
        fetchKycStatus();
    }, []);

    const submitKyc = async () => {
        setSubmitting(true);
        try {
            // Frontend Validation
            const aadhaarRegex = /^[2-9]{1}[0-9]{3}[0-9]{4}[0-9]{4}$/;
            const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

            if (!aadhaarRegex.test(aadhaarNumber)) {
                alert("Invalid Aadhaar Number format. It should be 12 digits and not start with 0 or 1.");
                setSubmitting(false);
                return;
            }

            if (!panRegex.test(panNumber)) {
                alert("Invalid PAN Number format. E.g., ABCDE1234F");
                setSubmitting(false);
                return;
            }

            // Simulate upload - in a real app, upload files via FormData to a storage service and get URLs
            const finalDocumentUrl = documentFile ? URL.createObjectURL(documentFile) : 'https://via.placeholder.com/300?text=Document+Image';
            const finalSelfieUrl = selfieFile ? URL.createObjectURL(selfieFile) : 'https://via.placeholder.com/300?text=Selfie+Image';

            const response = await api.post('/users/kyc/submit', {
                aadhaarNumber,
                panNumber,
                documentUrl: finalDocumentUrl,
                selfieUrl: finalSelfieUrl
            });

            if (response.data.success) {
                setStatus('PENDING');
                window.alert('Your KYC documents have been submitted successfully and are pending review.');
            } else {
                throw new Error(response.data.message);
            }
        } catch (error: any) {
            console.error('Error submitting KYC:', error);
            window.alert(error.response?.data?.message || error.message || 'Failed to submit KYC. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading KYC Status...</div>;

    if (status === 'PENDING') {
        return (
            <div className="max-w-md mx-auto mt-10">
                <Card>
                    <CardContent className="pt-10 pb-10 text-center space-y-4">
                        <span className="text-6xl mb-2 inline-block">⏳</span>
                        <h2 className="text-2xl font-bold text-gray-900">Verification Pending</h2>
                        <p className="text-gray-600">Your KYC is under review. This usually takes 1-2 business days.</p>
                        <div className="pt-4">
                            <Button variant="secondary" onClick={() => navigate('/')} fullWidth>Return Home</Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (status === 'APPROVED' || status === 'VERIFIED') {
        return (
            <div className="max-w-md mx-auto mt-10">
                <Card>
                    <CardContent className="pt-10 pb-10 text-center space-y-4">
                        <span className="text-6xl mb-2 inline-block">✅</span>
                        <h2 className="text-2xl font-bold text-gray-900">KYC Verified</h2>
                        <p className="text-gray-600">Your identity has been verified. You now have full access to all features.</p>
                        <div className="pt-4">
                            <Button onClick={() => navigate('/')} fullWidth>Return Home</Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="max-w-md mx-auto mt-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Identity Verification</h1>
                <p className="text-sm text-gray-500 mt-1">
                    Please complete your KYC to unlock full wallet features and higher transaction limits.
                </p>
            </div>

            {status === 'REJECTED' && (
                <div className="bg-red-50 text-red-800 p-4 rounded-xl mb-6 border border-red-200 text-sm font-medium">
                    ⚠️ Your previous KYC submission was rejected. Please review your details and submit again.
                </div>
            )}

            <Card>
                <CardContent className="pt-6">
                    {step === 1 ? (
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-gray-900 mb-4 text-center">Step 1: Identity Details</h3>
                            <Input
                                label="Aadhaar Number"
                                type="number"
                                placeholder="12 Digit Aadhaar"
                                value={aadhaarNumber}
                                onChange={(e) => setAadhaarNumber(e.target.value)}
                                maxLength={12}
                            />
                            <Input
                                label="PAN Number"
                                placeholder="PAN Card Number"
                                value={panNumber}
                                onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                                maxLength={10}
                                className="uppercase"
                            />
                            <div className="pt-4">
                                <Button
                                    onClick={() => setStep(2)}
                                    disabled={!aadhaarNumber || !panNumber}
                                    fullWidth
                                >
                                    Next: Documents
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-gray-900 mb-4 text-center">Step 2: Document Upload</h3>

                            <label className="block p-6 border-2 border-dashed border-gray-300 rounded-xl text-center bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors">
                                <input type="file" className="hidden" accept="image/*,.pdf" onChange={handleDocumentChange} />
                                <span className="text-3xl mb-2 block">📄</span>
                                <p className="font-semibold text-gray-700">Aadhaar/PAN Document</p>
                                {documentFile ? (
                                    <p className="text-xs text-green-600 mt-1">✓ File selected: {documentFile.name}</p>
                                ) : (
                                    <p className="text-xs text-gray-500 mt-1">Click to browse file</p>
                                )}
                            </label>

                            <label className="block p-6 border-2 border-dashed border-gray-300 rounded-xl text-center bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors">
                                <input type="file" className="hidden" accept="image/*" capture="user" onChange={handleSelfieChange} />
                                <span className="text-3xl mb-2 block">📷</span>
                                <p className="font-semibold text-gray-700">Selfie with ID</p>
                                {selfieFile ? (
                                    <p className="text-xs text-green-600 mt-1">✓ File selected: {selfieFile.name}</p>
                                ) : (
                                    <p className="text-xs text-gray-500 mt-1">Click to take selfie or browse</p>
                                )}
                            </label>

                            <div className="pt-4 space-y-3">
                                <Button
                                    onClick={submitKyc}
                                    disabled={submitting || !documentFile || !selfieFile}
                                    fullWidth
                                >
                                    {submitting ? 'Submitting...' : 'Submit KYC'}
                                </Button>
                                <Button
                                    variant="ghost"
                                    onClick={() => setStep(1)}
                                    fullWidth
                                >
                                    Back to Step 1
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};
