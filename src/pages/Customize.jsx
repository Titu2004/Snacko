import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { Check } from 'lucide-react';

const BAG_OPTIONS = [
  { id: 'kurkure_orange', name: 'Kurkure – Orange', price: 50 },
  { id: 'lays_green', name: 'Lay’s – Green', price: 50 },
  { id: 'lays_blue', name: 'Lay’s – Blue', price: 50 },
  { id: 'doritos_red', name: 'Doritos – Red', price: 50 },
  { id: 'doritos_purple', name: 'Doritos – Purple', price: 50 },
  { id: 'tedhe_medhe', name: 'Tedhe Medhe', price: 50 },
  { id: 'mad_angles_red', name: 'Mad Angles – Red', price: 50 },
  { id: 'uncle_chips_green', name: 'Uncle Chips – Green', price: 50 }
];

const VEGGIES = ['Onion', 'Cucumber', 'Sweet Corn', 'Tomato', 'Coriander Leaves', 'Chilli'];
const SAUCES = ['Tandoori Mayo', 'Liquid Cheese', 'Peri Peri', 'Mayo', 'Honey Mustard', 'Mint Chutney'];

export default function Customize() {
  const navigate = useNavigate();
  const addToCart = useStore(state => state.addToCart);

  const [step, setStep] = useState(1);
  const [selectedBag, setSelectedBag] = useState(null);
  const [selectedVeggies, setSelectedVeggies] = useState([]);
  const [selectedSauces, setSelectedSauces] = useState([]);

  const toggleItem = (list, setList, item) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleFinish = () => {
    addToCart({
      type: 'bag',
      name: `${selectedBag.name} Snacko`,
      price: selectedBag.price,
      details: {
        veggies: selectedVeggies,
        sauces: selectedSauces
      }
    });
    navigate('/add-another');
  };

  return (
    <div className="animate-slide">
      <div className="flex-between mb-4">
        <h2 className="text-yellow" style={{ fontSize: '2rem' }}>Step {step} of 2</h2>
        <span className="text-orange" style={{ fontWeight: 800 }}>
          {step === 1 ? 'Choose Snacko' : 'Add Toppings'}
        </span>
      </div>

      {step === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {BAG_OPTIONS.map(bag => (
            <div 
              key={bag.id}
              className="glass-card" 
              style={{
                cursor: 'pointer',
                borderColor: selectedBag?.id === bag.id ? 'var(--primary-orange)' : 'rgba(255,255,255,0.1)',
                borderWidth: selectedBag?.id === bag.id ? 2 : 1,
                padding: '20px'
              }}
              onClick={() => setSelectedBag(bag)}
            >
              <div className="flex-between">
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.4rem' }}>{bag.name}</h3>
                  <p className="text-orange" style={{ margin: '8px 0 0 0', fontWeight: 'bold' }}>₹{bag.price}</p>
                </div>
                {selectedBag?.id === bag.id && (
                  <div style={{ background: 'var(--primary-orange)', borderRadius: '50%', padding: 4 }}>
                    <Check color="white" size={24} />
                  </div>
                )}
              </div>
            </div>
          ))}
          
          <button 
            className="btn primary w-full mt-4" 
            disabled={!selectedBag}
            onClick={() => setStep(2)}
          >
            Next: Add Toppings
          </button>
        </div>
      )}

      {step === 2 && (

        <div>
          <h3 className="text-yellow">Veggies (Multi-Select)</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 24 }}>
            {VEGGIES.map(v => (
              <button 
                key={v}
                className={`btn ${selectedVeggies.includes(v) ? 'primary' : 'secondary'}`}
                style={{ padding: '8px 16px', fontSize: '0.9rem', flex: '1 0 calc(33% - 10px)' }}
                onClick={() => toggleItem(selectedVeggies, setSelectedVeggies, v)}
              >
                {v}
              </button>
            ))}
          </div>

          <h3 className="text-yellow">Sauces (Multi-Select)</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 24 }}>
            {SAUCES.map(s => (
              <button 
                key={s}
                className={`btn ${selectedSauces.includes(s) ? 'primary' : 'secondary'}`}
                style={{ padding: '8px 16px', fontSize: '0.9rem', flex: '1 0 calc(33% - 10px)' }}
                onClick={() => toggleItem(selectedSauces, setSelectedSauces, s)}
              >
                {s}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn secondary" onClick={() => setStep(1)} style={{ flex: 1 }}>
              Back
            </button>
            <button className="btn primary" onClick={handleFinish} style={{ flex: 2 }}>
              Add to Cart 🔥
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
