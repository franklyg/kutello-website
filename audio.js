export class AmbientAudio {
  constructor(worlds, active){
    this.worlds = worlds;
    const AudioConstructor=window.AudioContext||window.webkitAudioContext;
    if(!AudioConstructor)throw new Error('Audio unavailable');
    this.context=new AudioConstructor();
    this.enabled=false;
    const context=this.context;
    this.master=context.createGain();this.master.gain.value=0;this.master.connect(context.destination);
    this.filter=context.createBiquadFilter();this.filter.type='lowpass';this.filter.frequency.value=worlds[active].filter;
    const noiseLevel=context.createGain();noiseLevel.gain.value=.052;
    this.filter.connect(noiseLevel);noiseLevel.connect(this.master);
    const buffer=context.createBuffer(1,context.sampleRate*6,context.sampleRate);
    const data=buffer.getChannelData(0);let last=0;
    for(let i=0;i<data.length;i++){last=(last+.02*(Math.random()*2-1))/1.02;data[i]=last*3.5;}
    const noise=context.createBufferSource();noise.buffer=buffer;noise.loop=true;noise.connect(this.filter);noise.start();
    const reverb=context.createConvolver();
    const impulse=context.createBuffer(2,context.sampleRate*3,context.sampleRate);
    for(let channel=0;channel<2;channel++){const values=impulse.getChannelData(channel);for(let i=0;i<values.length;i++)values[i]=(Math.random()*2-1)*Math.pow(1-i/values.length,2.8);}
    reverb.buffer=impulse;const wet=context.createGain();wet.gain.value=.23;reverb.connect(wet);wet.connect(this.master);
    this.tones=worlds[active].frequencies.map((frequency,i)=>{
      const tone=context.createOscillator();tone.type='sine';tone.frequency.value=frequency;tone.detune.value=i%2?4:-3;
      const gain=context.createGain();gain.gain.value=i===0?.068:.027;
      tone.connect(gain);gain.connect(this.master);gain.connect(reverb);tone.start();
      const sway=context.createOscillator();sway.frequency.value=.075+i*.018;
      const depth=context.createGain();depth.gain.value=.008;sway.connect(depth);depth.connect(gain.gain);sway.start();
      return tone;
    });
  }
  async toggle(){
    await this.context.resume();
    this.enabled=!this.enabled;
    this.master.gain.setTargetAtTime(this.enabled ? .62 : 0,this.context.currentTime,.65);
    return this.enabled;
  }
  tune(index){
    this.worlds[index].frequencies.forEach((frequency,i)=>this.tones[i].frequency.setTargetAtTime(frequency,this.context.currentTime,.7));
    this.filter.frequency.setTargetAtTime(this.worlds[index].filter,this.context.currentTime,1);
  }
}
