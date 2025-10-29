import { useState } from "react";
import { getCep, getCoordinates } from "../../services/api";
import { Plus } from 'lucide-react';
import { toast, Bounce } from "react-toastify";

const Modal = ({ setDestinations }) => {

    const initialState = {
        cep: { value: "", error: "" },
        logradouro: { value: "", error: "" },
        numero: { value: "", error: "" },
        bairro: { value: "", error: "" },
        cidade: { value: "", error: "" },
        uf: { value: "", error: "" },
    };

    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState(initialState);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleClose = () => {
        setForm({ cep: "", logradouro: "", numero: "", bairro: "", cidade: "", uf: "" });
        setModalOpen(false);
    };

    const fetchCepData = async (cep) => {
        if (!/^\d{8}$/.test(cep)) {
            setForm(prev => ({
                ...prev,
                cep: { value: cep.value, error: "CEP inválido. Deve conter 8 dígitos." }
            }));
            return;
        }

        const data = await getCep(cep); 

        if (data) {
            setForm(prev => ({
                ...prev,
                logradouro: { ...prev.logradouro, value: data.logradouro || "" },
                bairro: { ...prev.bairro, value: data.bairro || "" },
                cidade: { ...prev.cidade, value: data.localidade || "" },
                uf: { ...prev.uf, value: data.uf || "" },
            }));
        }
    };

    const getFieldValue = (field) => {
        return field && field.value !== undefined ? field.value : field;
    };

    const fetchCoordinatesData = async () => {
        if (
            !getFieldValue(form.cep) ||
            !getFieldValue(form.logradouro) ||
            !getFieldValue(form.bairro) ||
            !getFieldValue(form.cidade) ||
            !getFieldValue(form.uf)
        ) {
            toast.info('Preencha todos os campos obrigatórios.', {
                position: "top-center",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: false,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "light",
                transition: Bounce,
            });
            return;
        }

        const address = `${form.logradouro.value}, ${form.numero}, ${form.bairro.value}, ${form.cidade.value}, ${form.uf.value}`;
        const data = await getCoordinates(address);

        if (data && data.results && data.results.length > 0) {
            const { lat, lng } = data.results[0].geometry?.location;

            setDestinations(prev => [
            ...prev,
            { nome: `${form.logradouro}, ${form.numero}`, coords: [lng, lat] }
            ]);

        } else {
            toast.info('Nenhuma coordenada encontrada para o endereço informado.', {
                position: "top-center",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: false,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "light",
                transition: Bounce,
            });
        }
        handleClose();
    };

    return(
        <>
            <button 
            className="text-white bg-blue-700 hover:bg-blue-800 font-medium rounded-lg text-sm px-5 py-2 text-center" 
            type="button"
            onClick={() => setModalOpen(true)}>
                <Plus color="white" size={24} />
            </button>

            {modalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="relative p-4 w-full max-w-2xl max-h-full">
                       <div className="relative bg-white rounded-lg shadow-sm">
                        {/* Modal header */}
                        <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t dark:border-gray-300 border-gray-200">
                            <h3 className="text-xl font-semibold text-gray-900">
                                Endereço
                            </h3>
                            <button type="button" onClick={() => handleClose()} className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center dark:hover:bg-gray-600 dark:hover:text-white" data-modal-hide="default-modal">
                                <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"/>
                                </svg>
                                <span className="sr-only">Close modal</span>
                            </button>
                        </div>
                        {/* Modal body  */}
                        <div className="p-4 md:p-5 space-y-4">
                            <form>
                                <div className="flex flex-col gap-1 w-full box-border pb-2">
                                    <label className="text-gray-700 text-sm">CEP *</label>
                                    <input
                                        type="text"
                                        name="cep"
                                        placeholder="Digite aqui"
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                                        value={form.cep.value}
                                        onChange={(e) => handleChange(e)}
                                        onBlur={() => fetchCepData(form.cep)}
                                    />
                                    {form.cep.error && <p className="text-xs text-red-500">{form.cep.error}</p>}
                                </div>
                                <div className="flex flex-col gap-1 w-full box-border pb-2">
                                    <label className="text-gray-700 text-sm">Logradouro *</label>
                                    <input
                                        type="text"
                                        name="logradouro"
                                        placeholder="Digite aqui"
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                                        value={form.logradouro.value}
                                        onChange={handleChange}
                                    />
                                    {form.logradouro.error && <p className="text-xs text-red-500">{form.logradouro.error}</p>}
                                </div>
                                <div className="flex flex-col gap-1 w-full box-border pb-2">
                                    <label className="text-gray-700 text-sm">Número</label>
                                    <input
                                        type="text"
                                        name="numero"
                                        placeholder="Digite aqui"
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                                        value={form.numero.value}
                                        onChange={handleChange}
                                    />
                                    {form.numero.error && <p className="text-xs text-red-500">{form.numero.error}</p>}
                                </div>
                                <div className="flex flex-col gap-1 w-full box-border pb-2">
                                    <label className="text-gray-700 text-sm">Bairro *</label>
                                    <input
                                        type="text"
                                        name="bairro"
                                        placeholder="Digite aqui"
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                                        value={form.bairro.value}
                                        onChange={handleChange}
                                    />
                                    {form.bairro.error && <p className="text-xs text-red-500">{form.bairro.error}</p>}
                                </div>
                                <div className="flex gap-4">
                                    <div className="flex flex-col gap-1 w-96 box-border">
                                        <label className="text-gray-700 text-sm">Cidade *</label>
                                        <input
                                            type="text"
                                            name="cidade"
                                            placeholder="Digite aqui"
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                                            value={form.cidade.value}
                                            onChange={handleChange}
                                        />
                                        {form.cidade.error && <p className="text-xs text-red-500">{form.cidade.error}</p>}
                                    </div>
                                    <div className="flex flex-col gap-1 w-46 box-border">
                                        <label className="text-gray-700 text-sm">UF *</label>
                                        <input
                                            type="text"
                                            name="uf"
                                            placeholder="Digite aqui"
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                                            value={form.uf.value}
                                            onChange={handleChange}
                                        />
                                        {form.uf.error && <p className="text-xs text-red-500">{form.uf.error}</p>}
                                    </div>
                                </div>
                            </form>
                        </div>
                        {/* Modal footer */}
                        <div className="flex items-center p-4 md:p-5 border-t border-gray-200 rounded-b dark:border-gray-300">
                            <button data-modal-hide="default-modal" type="button" onClick={() => fetchCoordinatesData()} className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800">Adicionar</button>
                            <button data-modal-hide="default-modal" type="button" onClick={() => handleClose()} className="py-2.5 px-5 ms-3 text-sm font-medium text-gray-900 focus:outline-none bg-white rounded-lg border border-gray-200 hover:bg-gray-100 hover:text-blue-700 focus:z-10 focus:ring-4 focus:ring-gray-100 dark:focus:ring-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:text-white dark:hover:bg-gray-700">Cancelar</button>
                        </div>
                    </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Modal;