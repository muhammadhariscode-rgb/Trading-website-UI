import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function PricingPage({ onNavigate }) {
  const { demoLogin } = useAuth();
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'annual'

  const plans = [
    {
      id: 'paper',
      name: 'Paper Trader',
      tagline: 'Ideal for beginners and strategy backtesting.',
      priceMonthly: '$0',
      priceAnnual: '$0',
      badge: 'FREE FOREVER',
      features: [
        '$100,000 Instant Simulated Paper Capital',
        'Real-Time NASDAQ & Crypto Price Feeds',
        'Standard 1H Fibonacci Retracement Overlays',
        'Basic Limit & Market Order Tickets',
        'Standard Community Discord Support'
      ],
      cta: 'Start Free Account',
      popular: false,
      onAction: () => onNavigate('register')
    },
    {
      id: 'pro',
      name: 'Sharks TrueFind Pro Trader',
      tagline: 'For active day traders and quantitative swing traders.',
      priceMonthly: '$29',
      priceAnnual: '$24',
      badge: 'MOST POPULAR',
      features: [
        'Everything in Paper Trader Included',
        'Multi-Timeframe Horizon Matrix (1m - 1W)',
        'Dynamic Fibonacci Golden Flash Buy/Sell Alerts',
        'EMA 21/50/200 Momentum Ribbon Confluence',
        'Sub-12ms Low-Latency NASDAQ Order Routing',
        'Custom Resistance Alerts & Audio Notifications',
        '2FA Security & Multi-Device Session Inspection'
      ],
      cta: '⚡ Try Pro as Alex ($128k Demo)',
      popular: true,
      onAction: () => {
        demoLogin('demo@sharkstruefind.com');
        onNavigate('terminal');
      }
    },
    {
      id: 'vip',
      name: 'Institutional VIP',
      tagline: 'For hedge funds, family offices, and proprietary desks.',
      priceMonthly: '$199',
      priceAnnual: '$159',
      badge: 'QUANT FUND GRADE',
      features: [
        'Everything in Pro Trader Included',
        '$485,000+ VIP Trading Balance Allocation',
        'Direct FIX & Bloomberg Terminal API Gateway',
        'Dedicated Quantitative Portfolio Strategist',
        'Sub-5ms Colocated Execution Infrastructure',
        'Priority Algorithmic Webhook WebSockets',
        'Custom Risk Exposure & Drawdown Safeguards'
      ],
      cta: 'Login as Sarah VIP ($485k)',
      popular: false,
      onAction: () => {
        demoLogin('sarah@sharkstruefind.com');
        onNavigate('terminal');
      }
    }
  ];

  const faqs = [
    {
      q: 'Do I need to deposit real money to use the platform?',
      a: 'No! Every account starts with $100,000 in simulated paper trading capital, letting you test real-time NASDAQ algorithmic signals without risking your personal funds.'
    },
    {
      q: 'How does the Fibonacci Buy Flash signal work?',
      a: 'Our algorithmic engine continuously tracks the 23.6%, 38.2%, 50.0%, and 61.8% golden ratio retracement levels. When a high-volume bounce aligns with EMA momentum, a high-confluence flash signal is displayed.'
    },
    {
      q: 'Can I switch between the demo trader profiles?',
      a: 'Yes, you can switch between Alex Vance (Pro Trader, $128k) and Sarah Jenkins (VIP Manager, $485k) with 1 click directly from the user menu or the pricing cards above.'
    },
    {
      q: 'Is my data and session protected?',
      a: 'Sharks TrueFind utilizes 256-Bit SSL encryption, isolated browser session storage, and optional Two-Factor Authentication (2FA) for trade authorization.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 lg:p-12 animate-in fade-in duration-150">
      <div className="max-w-[1440px] mx-auto space-y-12">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
            TRANSPARENT INSTITUTIONAL ACCESS
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight">
            Predictable Pricing for Serious Traders
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Choose the plan that fits your execution volume. All accounts include full simulated paper trading with zero financial obligation.
          </p>

          {/* Billing Switch */}
          <div className="pt-4 flex items-center justify-center gap-3">
            <span className={`text-xs font-bold ${billingCycle === 'monthly' ? 'text-slate-900' : 'text-slate-400'}`}>
              Monthly Billing
            </span>
            <button
              onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'annual' : 'monthly')}
              className="w-12 h-6 flex items-center rounded-full p-1 bg-blue-600 transition cursor-pointer"
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                  billingCycle === 'annual' ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
            <span className={`text-xs font-bold flex items-center gap-1.5 ${billingCycle === 'annual' ? 'text-slate-900' : 'text-slate-400'}`}>
              Annual Billing
              <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">
                Save 20%
              </span>
            </span>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto items-stretch">
          {plans.map((plan) => {
            const price = billingCycle === 'monthly' ? plan.priceMonthly : plan.priceAnnual;
            return (
              <div
                key={plan.id}
                className={`rounded-3xl p-8 flex flex-col justify-between transition-all duration-200 relative ${
                  plan.popular
                    ? 'bg-gradient-to-b from-slate-900 to-slate-950 text-white border-2 border-blue-500 shadow-2xl scale-[1.02]'
                    : 'bg-white border border-slate-200/90 shadow-sm text-slate-800 hover:shadow-md'
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black text-[10px] uppercase tracking-wider px-3 py-1 rounded-full shadow-md">
                    {plan.badge}
                  </span>
                )}

                <div>
                  
                  {/* Card Title */}
                  <div className="flex items-center justify-between mb-2">
                    <h3 className={`text-xl font-bold tracking-tight ${plan.popular ? 'text-white' : 'text-slate-900'}`}>
                      {plan.name}
                    </h3>
                    {!plan.popular && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <p className={`text-xs mb-6 ${plan.popular ? 'text-slate-400' : 'text-slate-500'}`}>
                    {plan.tagline}
                  </p>

                  {/* Price */}
                  <div className="flex items-baseline gap-1 mb-8">
                    <span className={`text-4xl font-black font-mono tracking-tight ${plan.popular ? 'text-white' : 'text-slate-950'}`}>
                      {price}
                    </span>
                    <span className={`text-xs ${plan.popular ? 'text-slate-400' : 'text-slate-500'}`}>
                      / month {billingCycle === 'annual' && '(billed annually)'}
                    </span>
                  </div>

                  {/* Feature Checklist */}
                  <div className="space-y-3 mb-8">
                    <span className={`text-[11px] font-bold uppercase tracking-wider block ${plan.popular ? 'text-blue-400' : 'text-slate-400'}`}>
                      Included Features:
                    </span>
                    {plan.features.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs">
                        <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                            <polyline points="20 6 9 17 4 12"></polyline>
                          </svg>
                        </div>
                        <span className={plan.popular ? 'text-slate-200' : 'text-slate-600'}>
                          {feat}
                        </span>
                      </div>
                    ))}
                  </div>

                </div>

                {/* Card CTA */}
                <button
                  onClick={plan.onAction}
                  className={`w-full py-3 px-4 font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer ${
                    plan.popular
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                  }`}
                >
                  <span>{plan.cta}</span>
                  <span>→</span>
                </button>

              </div>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto pt-12 border-t border-slate-200">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Everything you need to know about Sharks TrueFind quantitative trading platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs">
                <h4 className="text-xs font-bold text-slate-900 mb-2">{faq.q}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
